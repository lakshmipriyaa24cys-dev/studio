'use server';

/**
 * @fileOverview Generates a social shaming message based on a pre-written embarrassing message.
 *
 * - generateSocialShamingMessage - A function that generates a social shaming message.
 * - SocialShamingMessageInput - The input type for the generateSocialShamingMessage function.
 * - SocialShamingMessageOutput - The return type for the generateSocialShamingMessage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SocialShamingMessageInputSchema = z.object({
  embarrassingMessage: z
    .string()
    .describe('A pre-written embarrassing message provided by the user.'),
});
export type SocialShamingMessageInput = z.infer<typeof SocialShamingMessageInputSchema>;

const SocialShamingMessageOutputSchema = z.object({
  platform: z.string().describe('The social media platform to post the message on.'),
  instructions: z.string().describe('Instructions on how to post the message on the platform.'),
  message: z.string().describe('The embarrassing message to post.'),
});
export type SocialShamingMessageOutput = z.infer<typeof SocialShamingMessageOutputSchema>;

export async function generateSocialShamingMessage(
  input: SocialShamingMessageInput
): Promise<SocialShamingMessageOutput> {
  return socialShamingMessageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'socialShamingMessagePrompt',
  input: {schema: SocialShamingMessageInputSchema},
  output: {schema: SocialShamingMessageOutputSchema},
  prompt: `You are an AI assistant designed to help users enforce accountability.

  The user has failed to complete a task and must now post an embarrassing message to a social media platform.

  The user has provided the following embarrassing message: {{{embarrassingMessage}}}

  Your task is to choose a social media platform and provide instructions on how to post the message to that platform.
  Return the social media platform, the instructions and the embarrassing message.
  Do not include hashtags, or any other formatting to the message.
`,
});

const socialShamingMessageFlow = ai.defineFlow(
  {
    name: 'socialShamingMessageFlow',
    inputSchema: SocialShamingMessageInputSchema,
    outputSchema: SocialShamingMessageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
