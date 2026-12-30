package com.talkx.messenger.data.repository

import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.talkx.messenger.domain.model.ChatThread
import com.talkx.messenger.domain.model.Message
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class ChatRepository @Inject constructor(
    private val db: FirebaseFirestore
) {
    fun observeChats(uid: String): Flow<List<ChatThread>> = callbackFlow {
        val listener = db.collection("chats")
            .whereArrayContains("memberIds", uid)
            .limit(50)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                val items = snapshot?.documents?.mapNotNull { it.toObject(ChatThread::class.java) }
                    ?: emptyList()
                trySend(items)
            }
        awaitClose { listener.remove() }
    }

    fun observeMessages(chatId: String, pageSize: Long = 50L): Flow<List<Message>> = callbackFlow {
        val listener = db.collection("chats")
            .document(chatId)
            .collection("messages")
            .orderBy("createdAt", Query.Direction.ASCENDING)
            .limitToLast(pageSize)
            .addSnapshotListener { snapshot, error ->
                if (error != null) {
                    close(error)
                    return@addSnapshotListener
                }
                val items = snapshot?.documents?.mapNotNull { it.toObject(Message::class.java) }
                    ?: emptyList()
                trySend(items)
            }
        awaitClose { listener.remove() }
    }

    suspend fun sendMessage(chatId: String, senderId: String, text: String): Result<Unit> =
        runCatching {
            val clean = text.trim().take(4000)
            require(clean.isNotEmpty()) { "Message cannot be empty." }
            val msgRef = db.collection("chats").document(chatId).collection("messages").document()
            val batch = db.batch()
            batch.set(
                msgRef,
                mapOf(
                    "id" to msgRef.id,
                    "chatId" to chatId,
                    "senderId" to senderId,
                    "text" to clean,
                    "mediaType" to "text",
                    "status" to "sent",
                    "encrypted" to true,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            )
            batch.update(
                db.collection("chats").document(chatId),
                mapOf(
                    "lastMessageText" to clean.take(200),
                    "lastMessageSenderId" to senderId,
                    "updatedAt" to FieldValue.serverTimestamp(),
                )
            )
            batch.commit().await()
        }
}
