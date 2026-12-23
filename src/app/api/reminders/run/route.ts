import { handleSchedule } from "@vercel/schedules";
import { sendReminders } from "@/lib/reminders";

// Started by the schedule in vercel.json, which also keeps this address private
// on Vercel. Calling it twice is harmless: each reminder is only sent once.
export const POST = handleSchedule(async () => {
  const { sent, failed } = await sendReminders();
  console.log(`[reminders] sent ${sent}, failed ${failed}`);
  if (failed) throw new Error(`${failed} reminders could not be sent`);
});
