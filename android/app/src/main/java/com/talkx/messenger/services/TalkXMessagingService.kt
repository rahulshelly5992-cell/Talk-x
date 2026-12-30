package com.talkx.messenger.services

import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class TalkXMessagingService : FirebaseMessagingService() {
    override fun onNewToken(token: String) {
        super.onNewToken(token)
        // Persist token into /devices/{uid}/items/{deviceId} when authenticated
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)
        // Respect DND and Sleep Mode preferences before displaying NotificationCompat alert
    }
}
