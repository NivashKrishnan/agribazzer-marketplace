import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { eq, or, and, desc } from "drizzle-orm";
import { getAuthFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const withUserId = searchParams.get("with");

    if (withUserId) {
      const otherId = parseInt(withUserId);
      const msgs = await db
        .select({
          id: messages.id,
          senderId: messages.senderId,
          receiverId: messages.receiverId,
          content: messages.content,
          isRead: messages.isRead,
          createdAt: messages.createdAt,
          productId: messages.productId,
        })
        .from(messages)
        .where(
          or(
            and(
              eq(messages.senderId, auth.userId),
              eq(messages.receiverId, otherId)
            ),
            and(
              eq(messages.senderId, otherId),
              eq(messages.receiverId, auth.userId)
            )
          )
        )
        .orderBy(desc(messages.createdAt))
        .limit(50);

      return NextResponse.json({ messages: msgs.reverse() });
    }

    // Get all conversations
    const allMessages = await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        content: messages.content,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(
        or(
          eq(messages.senderId, auth.userId),
          eq(messages.receiverId, auth.userId)
        )
      )
      .orderBy(desc(messages.createdAt))
      .limit(100);

    return NextResponse.json({ messages: allMessages });
  } catch (error) {
    console.error("Messages GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthFromRequest(request);
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { receiverId, content, productId } = await request.json();

    const [msg] = await db
      .insert(messages)
      .values({
        senderId: auth.userId,
        receiverId,
        content,
        productId,
        isRead: false,
      })
      .returning();

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch (error) {
    console.error("Messages POST error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
