'use server';

/**
 * @fileOverview Summarizes a company's placement history to identify key skills and interview patterns.
 *
 * - summarizeCompanyPlacementHistory - A function that summarizes company placement history.
 * - SummarizeCompanyPlacementHistoryInput - The input type for the summarizeCompanyPlacementHistory function.
 * - SummarizeCompanyPlacementHistoryOutput - The return type for the summarizeCompanyPlacementHistory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCompanyPlacementHistoryInputSchema = z.object({
  companyName: z.string().describe('The name of the company.'),
  placementHistory: z.string().describe('Detailed placement history data for the company.'),
});
export type SummarizeCompanyPlacementHistoryInput = z.infer<
  typeof SummarizeCompanyPlacementHistoryInputSchema
>;

const SummarizeCompanyPlacementHistoryOutputSchema = z.object({
  summary: z.string().describe('A summary of the company\'s placement history.'),
  keySkills: z.string().describe('Key skills commonly sought by the company.'),
  interviewPatterns: z
    .string()
    .describe('Typical interview patterns observed during the company\'s recruitment process.'),
});
export type SummarizeCompanyPlacementHistoryOutput = z.infer<
  typeof SummarizeCompanyPlacementHistoryOutputSchema
>;

export async function summarizeCompanyPlacementHistory(
  input: SummarizeCompanyPlacementHistoryInput
): Promise<SummarizeCompanyPlacementHistoryOutput> {
  return summarizeCompanyPlacementHistoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeCompanyPlacementHistoryPrompt',
  input: {schema: SummarizeCompanyPlacementHistoryInputSchema},
  output: {schema: SummarizeCompanyPlacementHistoryOutputSchema},
  prompt: `You are an expert career counselor.

You are provided with the placement history of a company.

Based on this placement history, create a summary, identify key skills the company looks for, and describe typical interview patterns.

Company Name: {{{companyName}}}
Placement History: {{{placementHistory}}}

Summary:
Key Skills:
Interview Patterns: `,
});

const summarizeCompanyPlacementHistoryFlow = ai.defineFlow(
  {
    name: 'summarizeCompanyPlacementHistoryFlow',
    inputSchema: SummarizeCompanyPlacementHistoryInputSchema,
    outputSchema: SummarizeCompanyPlacementHistoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
