"use client";

import * as React from "react";
import type { WeddingThemeProps } from "../types";

export interface Invitation extends Pick<WeddingThemeProps, "data" | "guest" | "slug" | "wishes"> {
  isPreview: boolean;
  isDraft: boolean;
  openRsvp: () => void;
  openGift: () => void;
  openPhoto: (index: number) => void;
}

export const InvitationContext = React.createContext<Invitation | null>(null);

export function useInvitation(): Invitation {
  const invitation = React.useContext(InvitationContext);
  if (!invitation) throw new Error("Theme sections must be rendered inside InvitationShell.");
  return invitation;
}
