'use server';

/**
 * @fileOverview Provides AI-powered design suggestions based on canvas size and uploaded image.
 *
 * - generateDesignSuggestions - A function that generates design suggestions.
 * - GenerateDesignSuggestionsInput - The input type for the generateDesignSuggestions function.
 * - GenerateDesignSuggestionsOutput - The return type for the generateDesignSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDesignSuggestionsInputSchema = z.object({
  canvasWidthCm: z
    .number()
    .describe('The width of the canvas in centimeters.'),
  canvasHeightCm: z
    .number()
    .describe('The height of the canvas in centimeters.'),
  imageUri: z
    .string()
    .describe(
      'The uploaded image as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected format
    ),
});
export type GenerateDesignSuggestionsInput = z.infer<typeof GenerateDesignSuggestionsInputSchema>;

const GenerateDesignSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('An array of design suggestions.'),
});
export type GenerateDesignSuggestionsOutput = z.infer<typeof GenerateDesignSuggestionsOutputSchema>;

export async function generateDesignSuggestions(
  input: GenerateDesignSuggestionsInput
): Promise<GenerateDesignSuggestionsOutput> {
  return generateDesignSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDesignSuggestionsPrompt',
  input: {schema: GenerateDesignSuggestionsInputSchema},
  output: {schema: GenerateDesignSuggestionsOutputSchema},
  prompt: `You are a design assistant helping users create canvas compositions.

  Based on the canvas size (width: {{canvasWidthCm}} cm, height: {{canvasHeightCm}} cm) and the uploaded image, provide a list of creative design suggestions.

  Consider different layouts, color schemes, and image placements.
  The image that will be placed on the canvas is represented by the following URL: {{media url=imageUri}}.
  Return specific and actionable suggestions.
  Each suggestion should be a new line in the answer.
  Format the output as a JSON array of strings.
  `,
});

const generateDesignSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateDesignSuggestionsFlow',
    inputSchema: GenerateDesignSuggestionsInputSchema,
    outputSchema: GenerateDesignSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
