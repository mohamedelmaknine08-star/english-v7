package ma.englishbilarabi.test;
import android.app.*; import android.content.*; import android.os.Build;
public class Remind extends BroadcastReceiver {
  public void onReceive(Context c, Intent i) {
    try {
      NotificationManager m = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
      Notification.Builder b = new Notification.Builder(c).setSmallIcon(c.getApplicationInfo().icon).setContentTitle("English بالعربي").setContentText(i.getStringExtra("text")).setAutoCancel(true)
        .setContentIntent(PendingIntent.getActivity(c, 0, new Intent(c, Main.class), 0x04000000));
      if (Build.VERSION.SDK_INT >= 26) {
        Class<?> ch = Class.forName("android.app.NotificationChannel");
        NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(m, ch.getConstructor(String.class, CharSequence.class, int.class).newInstance("daily", "التذكير اليومي", 3));
        Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "daily");
      }
      m.notify(1, b.build());
    } catch (Exception e) { }
  }
}
