import { LEETCODE_GRAPHQL, GQL_QUESTION_DATA } from '../utils/constants.js';

export async function fetchQuestionData(titleSlug) {
  try {
    const response = await fetch(LEETCODE_GRAPHQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: GQL_QUESTION_DATA,
        variables: { titleSlug }
      })
    });
    
    if (!response.ok) {
      throw new Error(`GraphQL Error: ${response.status}`);
    }

    const data = await response.json();
    if (data && data.data && data.data.question) {
      return data.data.question;
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch LeetCode GraphQL data:", error);
    return null;
  }
}
