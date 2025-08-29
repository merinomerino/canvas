'use server';

/**
 * @fileOverview This file defines a Genkit flow for intelligently arranging multiple copies of a design onto standard paper sizes.
 *
 * - intelligentLayoutArrangement - A function that handles the intelligent layout arrangement process.
 * - IntelligentLayoutArrangementInput - The input type for the intelligentLayoutArrangement function.
 * - IntelligentLayoutArrangementOutput - The return type for the intelligentLayoutArrangement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IntelligentLayoutArrangementInputSchema = z.object({
  designDataURL: z
    .string()
    .describe(
      'The data URL of the design to be arranged, in a format like data:image/png;base64,...'
    ),
  paperWidthCm: z.number().describe('The width of the paper in centimeters.'),
  paperHeightCm: z.number().describe('The height of the paper in centimeters.'),
  designWidthCm: z.number().describe('The width of the design in centimeters.'),
  designHeightCm: z.number().describe('The height of the design in centimeters.'),
});
export type IntelligentLayoutArrangementInput = z.infer<
  typeof IntelligentLayoutArrangementInputSchema
>;

const IntelligentLayoutArrangementOutputSchema = z.object({
  layout: z.string().describe(
    'A string representation of the layout, including the number of rows and columns and the arrangement of designs.'
  ),
  rows: z.number().describe('The number of rows in the layout.'),
  cols: z.number().describe('The number of columns in the layout.'),
});
export type IntelligentLayoutArrangementOutput = z.infer<
  typeof IntelligentLayoutArrangementOutputSchema
>;

export async function intelligentLayoutArrangement(
  input: IntelligentLayoutArrangementInput
): Promise<IntelligentLayoutArrangementOutput> {
  return intelligentLayoutArrangementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'intelligentLayoutArrangementPrompt',
  input: {schema: IntelligentLayoutArrangementInputSchema},
  output: {schema: IntelligentLayoutArrangementOutputSchema},
  prompt: `You are an expert in layout arrangement for printing. Given a design of width {{designWidthCm}} cm and height {{designHeightCm}} cm, and a paper of width {{paperWidthCm}} cm and height {{paperHeightCm}} cm, determine the optimal arrangement of the design on the paper to minimize waste and maximize the number of copies.

Return the number of rows and columns in the layout, and a string representation of the layout, including the arrangement of designs. The design is passed as a data URL: {{media url=designDataURL}}`,
});

const intelligentLayoutArrangementFlow = ai.defineFlow(
  {
    name: 'intelligentLayoutArrangementFlow',
    inputSchema: IntelligentLayoutArrangementInputSchema,
    outputSchema: IntelligentLayoutArrangementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
