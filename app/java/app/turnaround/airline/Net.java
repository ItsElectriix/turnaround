package app.turnaround.airline;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.Signature;
import java.security.cert.CertificateFactory;

/** Downloads, and the check that a downloaded game is genuine. */
final class Net {
  static byte[] get(String url, int max) throws IOException {
    HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
    try {
      c.setConnectTimeout(15000);
      c.setReadTimeout(15000);
      c.setUseCaches(false);
      if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
      return read(c.getInputStream(), max);
    } finally { c.disconnect(); }
  }

  static byte[] read(InputStream in, int max) throws IOException {
    try {
      ByteArrayOutputStream out = new ByteArrayOutputStream();
      byte[] b = new byte[8192];
      for (int n; (n = in.read(b)) > 0;) { out.write(b, 0, n); if (out.size() > max) throw new IOException("too big"); }
      return out.toByteArray();
    } finally { in.close(); }
  }

  /** True if the game carries the number asked for and its signature matches the certificate's key. */
  static boolean genuine(byte[] game, byte[] sig, byte[] cert, int n) throws Exception {
    if (!new String(game, "UTF-8").contains("<!--game:" + n + "-->")) return false;
    Signature s = Signature.getInstance("SHA256withRSA");
    s.initVerify(CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(cert)).getPublicKey());
    s.update(game);
    return s.verify(sig);
  }
}
