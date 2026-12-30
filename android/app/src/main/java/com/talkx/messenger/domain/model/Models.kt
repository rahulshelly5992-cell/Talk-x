package com.talkx.messenger.domain.model

import com.google.firebase.Timestamp

data class PublicUser(
    val uid: String = "",
    val displayName: String = "",
    val photoURL: String = "",
    val about: String = "",
    val online: Boolean = false,
    val isPublic: Boolean = true,
    val publicKey: String = "",
    val lastSeen: Timestamp? = null,
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class ChatThread(
    val id: String = "",
    val type: String = "direct",
    val name: String = "",
    val description: String = "",
    val photoURL: String = "",
    val memberIds: List<String> = emptyList(),
    val adminIds: List<String> = emptyList(),
    val createdBy: String = "",
    val lastMessageText: String = "",
    val lastMessageSenderId: String = "",
    val announcement: String = "",
    val inviteCode: String = "",
    val onlyAdminsMessage: Boolean = false,
    val disappearingHours: Long = 0L,
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)

data class Message(
    val id: String = "",
    val chatId: String = "",
    val senderId: String = "",
    val text: String = "",
    val mediaType: String = "text",
    val mediaUrl: String = "",
    val replyToId: String = "",
    val replyPreview: String = "",
    val forwarded: Boolean = false,
    val edited: Boolean = false,
    val deletedForEveryone: Boolean = false,
    val pinned: Boolean = false,
    val encrypted: Boolean = true,
    val iv: String = "",
    val status: String = "sent",
    val createdAt: Timestamp? = null,
    val updatedAt: Timestamp? = null
)
