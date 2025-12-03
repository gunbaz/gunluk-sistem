// ========================================
// SPOR SYSTEM MODULE
// ========================================
// Manages favorite exercises and workout templates

import { SPOR_STORAGE_KEYS, POPULER_HAREKETLER } from './config.js';

// ========================================
// FAVORITE EXERCISES
// ========================================

/**
 * Get favorite exercises from localStorage
 * @returns {Array} Array of favorite exercise objects
 */
export function getFavoriteExercises() {
    const saved = localStorage.getItem(SPOR_STORAGE_KEYS.FAVORITE_EXERCISES);
    return saved ? JSON.parse(saved) : [];
}

/**
 * Add exercise to favorites
 * @param {Object} exercise - Exercise object {name, category, defaultSets, defaultReps, defaultWeight}
 * @returns {boolean} Success status
 */
export function addToFavorites(exercise) {
    const favorites = getFavoriteExercises();

    // Check if already exists
    const exists = favorites.some(fav =>
        fav.name === exercise.name && fav.category === exercise.category
    );

    if (exists) {
        return false;
    }

    favorites.push({
        id: `fav_${Date.now()}`,
        name: exercise.name,
        category: exercise.category,
        defaultSets: exercise.defaultSets || 3,
        defaultReps: exercise.defaultReps || 10,
        defaultWeight: exercise.defaultWeight || 0,
        addedAt: new Date().toISOString()
    });

    localStorage.setItem(SPOR_STORAGE_KEYS.FAVORITE_EXERCISES, JSON.stringify(favorites));
    return true;
}

/**
 * Remove exercise from favorites
 * @param {string} exerciseId - Favorite exercise ID
 * @returns {boolean} Success status
 */
export function removeFromFavorites(exerciseId) {
    const favorites = getFavoriteExercises();
    const filtered = favorites.filter(fav => fav.id !== exerciseId);

    if (filtered.length === favorites.length) {
        return false; // Not found
    }

    localStorage.setItem(SPOR_STORAGE_KEYS.FAVORITE_EXERCISES, JSON.stringify(filtered));
    return true;
}

/**
 * Update favorite exercise defaults
 * @param {string} exerciseId - Favorite exercise ID
 * @param {Object} updates - Updates object {defaultSets, defaultReps, defaultWeight}
 * @returns {boolean} Success status
 */
export function updateFavoriteDefaults(exerciseId, updates) {
    const favorites = getFavoriteExercises();
    const index = favorites.findIndex(fav => fav.id === exerciseId);

    if (index === -1) {
        return false;
    }

    favorites[index] = {
        ...favorites[index],
        ...updates,
        updatedAt: new Date().toISOString()
    };

    localStorage.setItem(SPOR_STORAGE_KEYS.FAVORITE_EXERCISES, JSON.stringify(favorites));
    return true;
}

// ========================================
// WORKOUT TEMPLATES
// ========================================

/**
 * Get all workout templates
 * @returns {Array} Array of template objects
 */
export function getWorkoutTemplates() {
    const saved = localStorage.getItem(SPOR_STORAGE_KEYS.WORKOUT_TEMPLATES);
    return saved ? JSON.parse(saved) : [];
}

/**
 * Create a new workout template
 * @param {Object} template - Template object {name, exercises, diet, notes}
 * @returns {Object} Created template with ID
 */
export function createWorkoutTemplate(template) {
    const templates = getWorkoutTemplates();

    const newTemplate = {
        id: `tpl_${Date.now()}`,
        name: template.name,
        exercises: template.exercises || [],
        diet: template.diet || '',
        notes: template.notes || '',
        createdAt: new Date().toISOString(),
        usedCount: 0
    };

    templates.push(newTemplate);
    localStorage.setItem(SPOR_STORAGE_KEYS.WORKOUT_TEMPLATES, JSON.stringify(templates));

    return newTemplate;
}

/**
 * Update a workout template
 * @param {string} templateId - Template ID
 * @param {Object} updates - Updates object
 * @returns {boolean} Success status
 */
export function updateWorkoutTemplate(templateId, updates) {
    const templates = getWorkoutTemplates();
    const index = templates.findIndex(tpl => tpl.id === templateId);

    if (index === -1) {
        return false;
    }

    templates[index] = {
        ...templates[index],
        ...updates,
        updatedAt: new Date().toISOString()
    };

    localStorage.setItem(SPOR_STORAGE_KEYS.WORKOUT_TEMPLATES, JSON.stringify(templates));
    return true;
}

/**
 * Delete a workout template
 * @param {string} templateId - Template ID
 * @returns {boolean} Success status
 */
export function deleteWorkoutTemplate(templateId) {
    const templates = getWorkoutTemplates();
    const filtered = templates.filter(tpl => tpl.id !== templateId);

    if (filtered.length === templates.length) {
        return false; // Not found
    }

    localStorage.setItem(SPOR_STORAGE_KEYS.WORKOUT_TEMPLATES, JSON.stringify(filtered));
    return true;
}

/**
 * Increment template usage count
 * @param {string} templateId - Template ID
 */
export function incrementTemplateUsage(templateId) {
    const templates = getWorkoutTemplates();
    const template = templates.find(tpl => tpl.id === templateId);

    if (template) {
        template.usedCount = (template.usedCount || 0) + 1;
        template.lastUsedAt = new Date().toISOString();
        localStorage.setItem(SPOR_STORAGE_KEYS.WORKOUT_TEMPLATES, JSON.stringify(templates));
    }
}

// ========================================
// LAST WORKOUT
// ========================================

/**
 * Get last workout (for quick repeat)
 * @returns {Object|null} Last workout object or null
 */
export function getLastWorkout() {
    const saved = localStorage.getItem(SPOR_STORAGE_KEYS.LAST_WORKOUT);
    return saved ? JSON.parse(saved) : null;
}

/**
 * Save last workout
 * @param {Object} workout - Workout object {exercises, diet, notes}
 */
export function saveLastWorkout(workout) {
    const lastWorkout = {
        exercises: workout.exercises || [],
        diet: workout.diet || '',
        notes: workout.notes || '',
        date: new Date().toISOString()
    };

    localStorage.setItem(SPOR_STORAGE_KEYS.LAST_WORKOUT, JSON.stringify(lastWorkout));
}

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Get all exercises (favorites + popular)
 * @param {string} category - Category filter (optional)
 * @returns {Object} Object with favorites and popular arrays
 */
export function getAllExercises(category = null) {
    const favorites = getFavoriteExercises();

    if (category) {
        return {
            favorites: favorites.filter(fav => fav.category === category),
            popular: POPULER_HAREKETLER[category] || []
        };
    }

    return {
        favorites,
        popular: POPULER_HAREKETLER
    };
}

/**
 * Search exercises by name
 * @param {string} query - Search query
 * @returns {Array} Array of matching exercises
 */
export function searchExercises(query) {
    const lowerQuery = query.toLowerCase();
    const favorites = getFavoriteExercises();
    const results = [];

    // Search in favorites
    favorites.forEach(fav => {
        if (fav.name.toLowerCase().includes(lowerQuery)) {
            results.push({ ...fav, source: 'favorite' });
        }
    });

    // Search in popular exercises
    Object.keys(POPULER_HAREKETLER).forEach(category => {
        POPULER_HAREKETLER[category].forEach(exerciseName => {
            if (exerciseName.toLowerCase().includes(lowerQuery)) {
                results.push({
                    name: exerciseName,
                    category: category,
                    source: 'popular'
                });
            }
        });
    });

    return results;
}

// ========================================
// EXPORTS
// ========================================

export default {
    // Favorites
    getFavoriteExercises,
    addToFavorites,
    removeFromFavorites,
    updateFavoriteDefaults,

    // Templates
    getWorkoutTemplates,
    createWorkoutTemplate,
    updateWorkoutTemplate,
    deleteWorkoutTemplate,
    incrementTemplateUsage,

    // Last workout
    getLastWorkout,
    saveLastWorkout,

    // Helpers
    getAllExercises,
    searchExercises
};
