-keep class com.talkx.messenger.domain.model.** { *; }
-keepattributes *Annotation*
-keepclassmembers class * {
    @com.google.firebase.firestore.PropertyName <fields>;
}
-keep class org.webrtc.** { *; }
