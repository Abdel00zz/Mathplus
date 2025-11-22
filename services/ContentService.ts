
import { validateLessonData } from '../utils/jsonValidator';
import { CURRICULUM_DATA } from '../data';

/**
 * ContentService
 * Stateless fetcher functions designed to be used with TanStack Query.
 * Caching is handled by the QueryClient, not here.
 */
export class ContentService {
    
    // Fetch curriculum
    static async getCurriculum() {
        // Return static data directly to avoid network 404s and ensure immediate availability
        return Promise.resolve(CURRICULUM_DATA);
    }

    // Get Lesson with specific naming: [chapterId]_lesson.json
    static async getChapterLesson(classId: string, chapterId: string) {
        // Use absolute path '/' to ensure it resolves correctly from nested routes
        // Add timestamp to prevent caching of stale 404s during development/deployment cycles
        const path = `/content/${classId}/${chapterId}/lesson/${chapterId}_lesson.json?t=${Date.now()}`;
        
        let response;
        try {
            response = await fetch(path);
        } catch (e) {
            throw new Error(`Erreur réseau lors du chargement de la leçon : ${path}`);
        }
        
        if (!response.ok) {
            throw new Error(`Fichier de leçon introuvable (404) : ${path}`);
        }

        let data;
        try {
            data = await response.json();
        } catch (e) {
            throw new Error(`Erreur de Syntaxe JSON dans le fichier : ${(e as Error).message}. Vérifiez les virgules et les guillemets.`);
        }

        // Validate Structure
        const validation = validateLessonData(data);
        if (!validation.isValid) {
            throw new Error(`Erreur de Structure JSON : ${validation.error}`);
        }

        return data;
    }

    // Get Quiz with specific naming: [chapterId]_quiz.json
    static async getChapterQuiz(classId: string, chapterId: string) {
        const path = `/content/${classId}/${chapterId}/quiz/${chapterId}_quiz.json?t=${Date.now()}`;
        const response = await fetch(path);

        if (!response.ok) throw new Error(`Quiz not found for ${chapterId}`);
        return response.json();
    }

    // Get Exercises with specific naming: [chapterId]_exercises.json
    static async getChapterExercises(classId: string, chapterId: string) {
        const path = `/content/${classId}/${chapterId}/exercises/${chapterId}_exercises.json?t=${Date.now()}`;
        const response = await fetch(path);

        if (!response.ok) throw new Error(`Exercises not found for ${chapterId}`);
        return response.json();
    }
}
