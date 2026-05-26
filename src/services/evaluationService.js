const db = require('../models');
const { calculateGrade, calculatePercentage, calculateAccuracy } = require('../helpers/gradeHelper');
const notificationService = require('./notificationService');
const emailService = require('./emailService');

class EvaluationService {
  evaluateAnswer(question, answer) {
    const marks = parseFloat(question.marks) || 1;
    const negative = parseFloat(question.negativeMarks) || 0;

    switch (question.questionType) {
      case 'mcq':
      case 'true_false': {
        const correctOption = question.options?.find((o) => o.isCorrect);
        const selected = answer.selectedOptionIds?.[0];
        const isCorrect = correctOption && selected === correctOption.id;
        return {
          isCorrect,
          marksAwarded: isCorrect ? marks : (selected ? -negative : 0),
          isEvaluated: true,
        };
      }
      case 'multiple_select': {
        const correctIds = question.options?.filter((o) => o.isCorrect).map((o) => o.id).sort();
        const selectedIds = (answer.selectedOptionIds || []).sort();
        const isCorrect = JSON.stringify(correctIds) === JSON.stringify(selectedIds);
        return {
          isCorrect,
          marksAwarded: isCorrect ? marks : (selectedIds.length ? -negative : 0),
          isEvaluated: true,
        };
      }
      case 'numerical': {
        const studentVal = parseFloat(answer.numericalAnswer);
        const correctVal = parseFloat(question.numericalAnswer);
        const tolerance = parseFloat(question.numericalTolerance) || 0;
        const isCorrect = !isNaN(studentVal) && Math.abs(studentVal - correctVal) <= tolerance;
        return { isCorrect, marksAwarded: isCorrect ? marks : 0, isEvaluated: true };
      }
      case 'fill_blank': {
        const blanks = question.fillBlanks || [];
        const answers = answer.textAnswer?.split('|') || [];
        let correct = 0;
        blanks.forEach((b, i) => {
          if (answers[i]?.trim().toLowerCase() === b.answer?.trim().toLowerCase()) correct++;
        });
        const ratio = blanks.length ? correct / blanks.length : 0;
        return {
          isCorrect: ratio === 1,
          marksAwarded: marks * ratio,
          isEvaluated: true,
        };
      }
      default:
        return { isCorrect: null, marksAwarded: 0, isEvaluated: false };
    }
  }

  async evaluateAttempt(attemptId) {
    const attempt = await db.ExamAttempt.findByPk(attemptId, {
      include: [
        { model: db.Exam, as: 'exam' },
        { model: db.StudentAnswer, as: 'answers', include: [{ model: db.Question, as: 'question', include: [{ model: db.QuestionOption, as: 'options' }] }] },
      ],
    });

    if (!attempt) throw new Error('Attempt not found');

    let obtainedMarks = 0;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;

    for (const answer of attempt.answers) {
      const question = answer.question;
      const hasResponse = answer.selectedOptionIds?.length || answer.textAnswer || answer.numericalAnswer != null;

      if (!hasResponse) {
        unattemptedCount++;
        continue;
      }

      const result = this.evaluateAnswer(question, answer);
      await answer.update({
        isCorrect: result.isCorrect,
        marksAwarded: result.marksAwarded,
        isEvaluated: result.isEvaluated,
      });

      obtainedMarks += parseFloat(result.marksAwarded) || 0;
      if (result.isCorrect) correctCount++;
      else if (result.isEvaluated) wrongCount++;
    }

    const totalMarks = attempt.answers.reduce((sum, a) => sum + (parseFloat(a.question?.marks) || 0), 0);
    const percentage = calculatePercentage(obtainedMarks, totalMarks);
    const grade = calculateGrade(percentage);
    const attempted = correctCount + wrongCount;
    const accuracy = calculateAccuracy(correctCount, attempted);
    const isPassed = obtainedMarks >= parseFloat(attempt.exam.passingMarks);

    const [result] = await db.Result.findOrCreate({
      where: { attemptId },
      defaults: {
        examId: attempt.examId,
        studentId: attempt.studentId,
        totalMarks,
        obtainedMarks,
        percentage,
        grade,
        isPassed,
        correctCount,
        wrongCount,
        unattemptedCount,
        accuracy,
      },
    });

    await result.update({
      obtainedMarks, percentage, grade, isPassed, correctCount, wrongCount, unattemptedCount, accuracy,
    });

    await attempt.update({ status: 'evaluated' });

  // Calculate rank
    const allResults = await db.Result.findAll({
      where: { examId: attempt.examId },
      order: [['obtainedMarks', 'DESC']],
    });
    for (let i = 0; i < allResults.length; i++) {
      await allResults[i].update({ rank: i + 1 });
    }

    return result;
  }

  async publishResult(resultId) {
    const result = await db.Result.findByPk(resultId, {
      include: [
        { model: db.Exam, as: 'exam' },
        { model: db.Student, as: 'student', include: [{ model: db.User, as: 'user' }] },
      ],
    });

    await result.update({ isPublished: true, publishedAt: new Date() });

    if (result.student?.user) {
      await notificationService.notifyResultPublished(result.student.user.id, result.exam, result);
      await emailService.sendResultPublishedEmail(result.student.user, result.exam, result);
    }

    return result;
  }
}

module.exports = new EvaluationService();
