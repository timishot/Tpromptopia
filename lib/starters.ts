import type { Entry } from "./prompt";

/** The prompts the site opens with, so there's something to use before anyone has posted. */
export const starters: Entry[] = [
  { id: "dinner", tag: "cooking", text: "I have [three things in the fridge] and [twenty minutes]. Give me one dinner I can make, then one thing worth buying to make it better." },
  { id: "explain", tag: "study", text: "Explain [photosynthesis] to me as if I’m [twelve], then ask me three questions to check I understood." },
  { id: "interview", tag: "work", text: "I have an interview for [the job] on [Thursday]. Ask me the hardest question first, then tell me what was weak about my answer." },
  { id: "two-days", tag: "travel", text: "Plan [two days] in [Lagos] for someone who hates [queues]. Put things near each other on the same day." },
  { id: "error", tag: "code", text: "Tell me what this error means in plain English, then tell me how to fix it: [paste the error]" },
  { id: "toast", tag: "fun", text: "Write a toast for [Ada]’s [wedding]. Make it thirty seconds long, with one true story about [the time she got lost], and no rhymes." },
  { id: "learn", tag: "study", text: "Make me a plan to learn [the guitar] in [fifteen minutes] a day. Tell me what to skip for now." },
  { id: "say-no", tag: "writing", text: "Help me say no to [an invitation] without lying or explaining too much. Give me three versions, shortest first." },
  { id: "budget", tag: "money", text: "I spend too much on [takeaways]. Give me a budget for [my monthly pay] I could keep, and tell me what I’d have to give up." },
  { id: "function", tag: "code", text: "Write a function in [Python] that [does one thing]. Then give me two inputs that would break it." },
  { id: "market", tag: "cooking", text: "Turn [this jollof recipe] into a shopping list for [eight people], and put things sold near each other together." },
  { id: "cut", tag: "writing", text: "Read this and tell me the one sentence to cut, and why: [your paragraph]" },
  { id: "phrases", tag: "travel", text: "Give me ten things to say in [Portuguese] for [ordering food], written the way they sound." },
  { id: "ignored", tag: "work", text: "Make this message polite, but hard to ignore: [your message]" },
  { id: "quiz", tag: "fun", text: "Write a quiz about [Afrobeats] for [five friends]. Start easy, and finish with one nobody will get." },
  { id: "both-sides", tag: "study", text: "Give me the best case for [an idea] and the best case against it. Then tell me what each side gets wrong." },
];
