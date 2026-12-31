package ecommerce_backend.config;

import java.util.Properties;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

@Configuration
public class MailConfig {

    private static final Logger log =
            LoggerFactory.getLogger(MailConfig.class);

    @Value("${spring.mail.host}")
    private String host;

    @Value("${spring.mail.port}")
    private int port;

    @Value("${spring.mail.username:}")
    private String username;

    @Value("${spring.mail.password:}")
    private String password;

    @Bean
    public JavaMailSender javaMailSender() {

        // Gmail shows app passwords as "abcd efgh ijkl mnop" - spaces must go.
        String cleanUsername = username == null ? "" : username.trim();
        String cleanPassword = password == null ? "" : password.replace(" ", "").trim();

        if (cleanUsername.isEmpty() || cleanPassword.isEmpty()) {
            log.error(
                    "MAIL NOT CONFIGURED | usernameSet={} | passwordSet={} | "
                            + "check MAIL_USERNAME / MAIL_PASSWORD in .env "
                            + "(file must be in the working directory: {})",
                    !cleanUsername.isEmpty(),
                    !cleanPassword.isEmpty(),
                    System.getProperty("user.dir")
            );
        } else {
            log.info(
                    "Mail configured | host={} | port={} | username={} | passwordLength={}",
                    host,
                    port,
                    cleanUsername,
                    cleanPassword.length()
            );
        }

        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();

        mailSender.setHost(host);
        mailSender.setPort(port);
        mailSender.setUsername(cleanUsername);
        mailSender.setPassword(cleanPassword);

        Properties props = mailSender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.starttls.required", "true");
        props.put("mail.debug", "false");

        // Mail is sent on a background thread, so generous timeouts are safe.
        // They only stop a dead SMTP server from holding a thread forever.
        props.put("mail.smtp.connectiontimeout", "20000");
        props.put("mail.smtp.timeout", "30000");
        props.put("mail.smtp.writetimeout", "30000");

        return mailSender;
    }
}