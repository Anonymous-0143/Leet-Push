export const LEETCODE_URL = "https://leetcode.com";
export const LEETCODE_GRAPHQL = "https://leetcode.com/graphql";
export const GITHUB_API_URL = "https://api.github.com";

export const STORAGE_KEYS = {
  GITHUB_TOKEN: "githubToken",
  USERNAME: "githubUsername",
  REPOSITORY: "githubRepo",
  BRANCH: "githubBranch",
  AUTO_PUSH: "autoPush",
  STATS: "stats"
};

export const DIFFICULTY_COLORS = {
  Easy: "brightgreen",
  Medium: "yellow",
  Hard: "red"
};

export const EXTENSION_MESSAGES = {
  SYNC_START: "SYNC_START",
  SYNC_SUCCESS: "SYNC_SUCCESS",
  SYNC_ERROR: "SYNC_ERROR",
  RECALCULATE_STATS: "RECALCULATE_STATS"
};

// GraphQL Queries
export const GQL_QUESTION_DATA = `
  query questionData($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      questionId
      questionFrontendId
      title
      titleSlug
      content
      isPaidOnly
      difficulty
      topicTags {
        name
        slug
      }
      hints
    }
  }
`;
