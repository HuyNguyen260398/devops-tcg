import { useEffect, useState } from "react";
import type { TownBuilding } from "@/towns/town";
import type { ServiceText } from "./cards";

// A service's text comes with its quarter's, the first time a card of that
// quarter opens (scripts/cards.mjs), and is kept.

type Text = Omit<ServiceText, "id">;

export type TextState =
  | { readonly status: "loading" }
  | { readonly status: "failed"; readonly retry: () => void }
  | { readonly status: "ready"; readonly text: Text };

const texts = new Map<string, Text>();
const coming = new Map<string, Promise<void>>();

export const forgetTexts = () => {
  texts.clear();
  coming.clear();
};

const fetchQuarter = async (quarter: string) => {
  const response = await fetch(`/towns/aws/cards/${quarter}.json`);
  if (!response.ok) {
    throw new Error(`the cards of ${quarter} answered ${response.status}`);
  }
  const found: Record<string, Text> = await response.json();
  Object.entries(found).forEach(([id, text]) => texts.set(id, text));
};
const quarterComes = (quarter: string) => {
  let comes = coming.get(quarter);
  if (!comes) {
    comes = fetchQuarter(quarter).catch((error) => {
      // So that the next try is a new one.
      coming.delete(quarter);
      throw error;
    });
    coming.set(quarter, comes);
  }
  return comes;
};

export const useServiceText = ({
  id,
  group: { id: quarter },
}: Pick<TownBuilding, "id" | "group">): TextState => {
  // How often it was asked for, so that asking again is a change.
  const [asked, ask] = useState(0);
  const [failed, setFailed] = useState<string | null>(null);
  const [, arrive] = useState(0);
  useEffect(() => {
    if (texts.has(id)) return;
    let live = true;
    setFailed(null);
    quarterComes(quarter).then(
      () => live && arrive((times) => times + 1),
      (error) => {
        console.warn("A card's text did not load:", error);
        if (live) setFailed(id);
      },
    );
    return () => {
      live = false;
    };
  }, [id, quarter, asked]);

  const text = texts.get(id);
  if (text) return { status: "ready", text };
  return failed === id
    ? { status: "failed", retry: () => ask((times) => times + 1) }
    : { status: "loading" };
};
