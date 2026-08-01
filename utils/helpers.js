/**
 * Format date to YYYY-MM-DD
 */
export function formatDate(date = new Date()) {
  return date.toISOString().split('T')[0];
}

/**
 * Pad problem ID (e.g. 1 -> 0001)
 */
export function padId(id) {
  return String(id).padStart(4, '0');
}

/**
 * Convert string to title case (for folder names)
 */
export function toTitleCase(str) {
  if (!str) return '';
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('-');
}

/**
 * Parse time/space complexity from comments or give a default.
 */
export function extractComplexity(code) {
  const timeMatch = code.match(/Time Complexity:\s*(O\([^)]+\))/i);
  const spaceMatch = code.match(/Space Complexity:\s*(O\([^)]+\))/i);
  
  return {
    time: timeMatch ? timeMatch[1] : 'O(?)',
    space: spaceMatch ? spaceMatch[1] : 'O(?)'
  };
}

/**
 * Generate problem folder name
 */
export function generateFolderName(frontendId, titleSlug) {
  const paddedId = padId(frontendId);
  const formattedTitle = toTitleCase(titleSlug);
  return `${paddedId}-${formattedTitle}`;
}

/**
 * Map LeetCode language string to file extension
 */
export function getExtensionForLanguage(language) {
  const map = {
    'python3': 'py',
    'python': 'py',
    'java': 'java',
    'cpp': 'cpp',
    'c': 'c',
    'csharp': 'cs',
    'javascript': 'js',
    'typescript': 'ts',
    'ruby': 'rb',
    'swift': 'swift',
    'go': 'go',
    'kotlin': 'kt',
    'scala': 'scala',
    'rust': 'rs',
    'php': 'php',
    'erlang': 'erl',
    'elixir': 'ex',
    'dart': 'dart'
  };
  return map[language.toLowerCase()] || 'txt';
}
