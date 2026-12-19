import { audio } from "@/lib/audio";
import { say } from "@/lib/lines";
import { mascot } from "@/lib/mascotBus";

/** The same warm reaction in every game. There is no "wrong" sound and no penalty. */
export async function praise(reveal: string[] = []) {
  audio.fx("good");
  mascot.play("happy", 2.4);
  return audio.say([say.praise(), ...reveal]);
}
export function encourage(tapped: string[], question: string[], hint: boolean) {
  audio.fx("soft");
  mascot.play("encourage", 2.4);
  return audio.say([...tapped, hint ? "hint" : say.encourage(), ...(hint ? [] : question)]);
}
export function ask(clips: string[]) {
  mascot.play("think", 2);
  return audio.say(clips);
}
