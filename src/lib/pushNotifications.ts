import Expo, { ExpoPushMessage, ExpoPushTicket } from "expo-server-sdk";
import { prisma } from "@/lib/prisma";

const expo = new Expo({ accessToken: process.env.EXPO_ACCESS_TOKEN });

export async function sendPushNotification(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { expoPushToken: true },
  });

  if (!user?.expoPushToken || !Expo.isExpoPushToken(user.expoPushToken)) {
    return;
  }

  const message: ExpoPushMessage = {
    to: user.expoPushToken,
    sound: "default",
    title,
    body,
    data,
    priority: "high",
  };

  try {
    const tickets: ExpoPushTicket[] = await expo.sendPushNotificationsAsync([message]);
    for (const ticket of tickets) {
      if (ticket.status === "error") {
        console.error(`Push notification error: ${ticket.message}`);
        if (ticket.details?.error === "DeviceNotRegistered") {
          await prisma.user.update({
            where: { id: userId },
            data: { expoPushToken: null, pushPlatform: null },
          });
        }
      }
    }
  } catch (error) {
    console.error("Failed to send push notification:", error);
  }
}

export async function sendCriticalAlertNotification(
  alert: {
    id: string;
    residentId: string;
    riskType: string;
    severity: string;
    recommendation: string;
  }
): Promise<void> {
  const resident = await prisma.resident.findUnique({
    where: { id: alert.residentId },
    select: { firstName: true, lastName: true, careHomeId: true, roomNumber: true },
  });

  if (!resident) return;

  // Find all nurses in the same care home with push tokens
  const nurses = await prisma.user.findMany({
    where: {
      careHomeId: resident.careHomeId,
      role: { in: ["nurse", "manager"] },
      expoPushToken: { not: null },
    },
    select: { id: true, expoPushToken: true },
  });

  const title = `CRITICAL: ${resident.firstName} ${resident.lastName} (Room ${resident.roomNumber})`;
  const body = `${alert.riskType.replace("_", " ").toUpperCase()} alert — ${alert.recommendation}`;
  const data = {
    alertId: alert.id,
    residentId: alert.residentId,
    type: "critical_alert",
  };

  const messages: ExpoPushMessage[] = nurses
    .filter((n) => n.expoPushToken && Expo.isExpoPushToken(n.expoPushToken))
    .map((n) => ({
      to: n.expoPushToken!,
      sound: "default" as const,
      title,
      body,
      data,
      priority: "high" as const,
    }));

  if (messages.length === 0) return;

  try {
    const chunks = expo.chunkPushNotifications(messages);
    for (const chunk of chunks) {
      const tickets = await expo.sendPushNotificationsAsync(chunk);
      for (let i = 0; i < tickets.length; i++) {
        const ticket = tickets[i];
        if (ticket.status === "error" && ticket.details?.error === "DeviceNotRegistered") {
          const userId = nurses[i]?.id;
          if (userId) {
            await prisma.user.update({
              where: { id: userId },
              data: { expoPushToken: null, pushPlatform: null },
            });
          }
        }
      }
    }
  } catch (error) {
    console.error("Failed to send critical alert notifications:", error);
  }
}
