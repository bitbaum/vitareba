"use client";

import { DictationField, type DictationFieldProps } from "@bitbaum/chatkit/react";

export type TextBoxProps = Omit<DictationFieldProps, "voice">;

/**
 * Every place a person types prose in Vita: chatkit's `DictationField`, so the
 * field behaves the same as everywhere else in the fleet.
 *
 * Voice is OFF here on purpose. What people type here is health data
 * (concerns, diagnoses, medication, clinical notes). Without a `transcribeUrl`,
 * chatkit uses the browser's speech recogniser, which in Chrome sends the audio
 * to Google. AGENTS.md ("Roles and AI") allows health data to go only to an
 * EU/CH-hosted provider under a DPA, with consent. Vita has no transcription
 * route like that yet. When one exists (consent-gated like `/api/ai/*`), pass
 * `voice={{ transcribeUrl }}` here.
 */
export function TextBox(props: TextBoxProps) {
  return <DictationField {...props} voice={false} />;
}
