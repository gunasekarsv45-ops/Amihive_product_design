package ecommerce_backend.config;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ThreadLocalRandom;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import ecommerce_backend.entity.Product;
import ecommerce_backend.entity.ProductQuestion;
import ecommerce_backend.entity.User;
import ecommerce_backend.repository.ProductQuestionRepository;
import ecommerce_backend.repository.ProductRepository;
import ecommerce_backend.repository.UserRepository;

/**
 * Demo data for Product Q&A: gives every product 10-15 answered questions.
 *
 * Runs only when  app.seed.product-questions=true  (env APP_SEED_PRODUCT_QUESTIONS=true).
 * Safe to run again: a product that already has any question is skipped.
 * Questions are asked by dummy customers (@example.com), never by real users.
 */
@Component
@ConditionalOnProperty(name = "app.seed.product-questions", havingValue = "true")
public class ProductQuestionSeeder implements CommandLineRunner {

    private static final Logger log =
            LoggerFactory.getLogger(ProductQuestionSeeder.class);

    private static final int MIN_PER_PRODUCT = 10;
    private static final int MAX_PER_PRODUCT = 15;

    private static final String[][] DEMO_USERS = {
            {"Priya Raman", "priya.raman@example.com", "9000000001"},
            {"Karthik Subramanian", "karthik.subramanian@example.com", "9000000002"},
            {"Divya Lakshmi", "divya.lakshmi@example.com", "9000000003"},
            {"Arun Kumar", "arun.kumar@example.com", "9000000004"},
            {"Meena Sundaram", "meena.sundaram@example.com", "9000000005"},
            {"Vignesh Prabhu", "vignesh.prabhu@example.com", "9000000006"},
            {"Anitha Rajan", "anitha.rajan@example.com", "9000000007"},
            {"Suresh Babu", "suresh.babu@example.com", "9000000008"},
            {"Kavitha Murugan", "kavitha.murugan@example.com", "9000000009"},
            {"Rahul Venkat", "rahul.venkat@example.com", "9000000010"},
            {"Deepa Krishnan", "deepa.krishnan@example.com", "9000000011"},
            {"Mohan Raj", "mohan.raj@example.com", "9000000012"}
    };

    // ---------------------------------------------------------
    // Questions for every product
    // ---------------------------------------------------------
    private static final String[][] COMMON = {
            {"Is this watch 100% original and authentic?",
                    "Yes. Every watch is sourced through authorised channels and checked by our Atelier team before dispatch, so you receive a genuine product."},
            {"How long does delivery take?",
                    "Orders are dispatched within 48 hours and usually reach you in 3 to 7 working days, depending on your pincode."},
            {"Is delivery free?",
                    "Delivery is free once your cart crosses the free-delivery amount shown in your cart. Below that, a small delivery charge applies."},
            {"Can I return it if I do not like it?",
                    "Yes, we have an easy 7-day return policy. The watch must be unused and in its original packaging."},
            {"Does it come with a warranty?",
                    "Yes, it comes with a manufacturer warranty. The warranty card is inside the box, so please keep it along with your invoice."},
            {"What comes in the box?",
                    "The watch, user manual, warranty card and our branded gift box. Any extra accessory is mentioned on the product page."},
            {"Is it good for gifting?",
                    "Yes, it arrives in premium packaging and is ready to gift."},
            {"Will I get an invoice with the order?",
                    "Yes, the invoice is included with your order."},
            {"Can I track my order?",
                    "Yes. After dispatch you can see the status under My Orders, and you will get a notification at each step."},
            {"Is it suitable for daily office wear?",
                    "Yes, the design suits both formal and casual outfits and is comfortable for all-day wear."},
            {"Does the colour look the same as in the pictures?",
                    "Our photos are taken in natural light, so a slight difference can appear depending on your screen settings."},
            {"What if it arrives damaged?",
                    "Please contact support within 48 hours of delivery with a few photos. We will arrange a replacement or refund."}
    };

    private static final String[][] SMART = {
            {"How long does the battery last?",
                    "Battery life depends on usage, but with normal use you can expect a couple of days on one charge. Heavy use such as continuous GPS shortens it."},
            {"Does it work with both Android and iPhone?",
                    "Yes, it pairs with Android phones and iPhones through the companion app."},
            {"Can I get calls and message notifications on the watch?",
                    "Yes. Once paired with your phone, call, message and app notifications show on the watch."},
            {"Is it water resistant?",
                    "It is splash and sweat resistant for everyday use. Please avoid swimming or hot showers unless the product page lists a swim rating."},
            {"Does it track heart rate and sleep?",
                    "Yes, it tracks heart rate, steps and sleep, and shows the details in the companion app."},
            {"Is a charger included in the box?",
                    "Yes, a charging cable or dock is included. A power adapter is not, so you can use any standard USB adapter."},
            {"Can I change the watch face?",
                    "Yes, you can choose from several watch faces through the app."},
            {"Can I change the strap?",
                    "Yes, the strap is replaceable with a standard strap of the same width."}
    };

    private static final String[][] ANALOG = {
            {"Does it need a battery, or is it automatic?",
                    "It depends on the movement. Quartz models use a battery, while automatic models wind with the movement of your wrist. The movement type is in the specifications."},
            {"How accurate is it?",
                    "Quartz watches stay accurate within a few seconds a month. Automatic watches can vary by a few seconds a day, which is normal for a mechanical movement."},
            {"Is it water resistant?",
                    "It handles daily splashes like handwashing and light rain. Please remove it for swimming or showers unless the product page says otherwise."},
            {"Can the strap size be adjusted?",
                    "Yes, the strap is adjustable. Any local watch shop can resize it in a few minutes if needed."},
            {"Will it suit a small wrist?",
                    "The case size is listed in the product details. Compare it with a watch you already wear to judge how it will sit on your wrist."},
            {"How often does it need servicing?",
                    "For automatic watches we suggest a service every 3 to 5 years. Quartz watches usually need a battery change every 2 to 3 years."},
            {"Is the glass scratch resistant?",
                    "The crystal protects the dial from everyday knocks, but no glass is completely scratch-proof, so avoid rough surfaces."},
            {"How should I take care of it?",
                    "Wipe it with a soft dry cloth and keep it away from strong magnets and heat. Avoid wearing it while using chemicals."}
    };

    private static final String[][] STRAP = {
            {"Which watches will this strap fit?",
                    "It fits watches with the same lug width. Please check the lug width in the specifications before ordering."},
            {"Is it easy to fit?",
                    "Yes. With quick-release pins it takes about a minute and needs no special tools."},
            {"Is the material comfortable for all-day wear?",
                    "Yes, it is soft and comfortable. Wipe off sweat after a workout to keep it fresh."},
            {"Can I use it with a smartwatch?",
                    "Yes, as long as the lug width and fitting match your watch."},
            {"How do I clean it?",
                    "Wipe it with a soft damp cloth and let it air dry. Avoid harsh chemicals."},
            {"Will the colour fade over time?",
                    "The colour is made to last with normal use, but long exposure to direct sunlight can dull it."},
            {"Is the length adjustable?",
                    "Yes, there are multiple holes so you can set it to your wrist size."},
            {"Is it available in other colours?",
                    "If other colours are available, you will see them in the colour options on this page."}
    };

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductQuestionRepository questionRepository;
    private final PasswordEncoder passwordEncoder;

    public ProductQuestionSeeder(
            ProductRepository productRepository,
            UserRepository userRepository,
            ProductQuestionRepository questionRepository,
            PasswordEncoder passwordEncoder) {

        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        List<User> askers = ensureDemoUsers();

        ThreadLocalRandom rnd = ThreadLocalRandom.current();

        int products = 0;
        int questions = 0;

        for (Product product : productRepository.findAll()) {

            if (Boolean.TRUE.equals(product.getArchived())) {
                continue;
            }

            final Long productId = product.getId();

            long existing = questionRepository.count(
                    (Specification<ProductQuestion>) (root, query, cb) ->
                            cb.equal(root.get("product").get("id"), productId));

            if (existing > 0) {
                continue;
            }

            List<String[]> pool = poolFor(product);
            Collections.shuffle(pool, rnd);

            int count = Math.min(
                    pool.size(),
                    rnd.nextInt(MIN_PER_PRODUCT, MAX_PER_PRODUCT + 1));

            List<ProductQuestion> rows = new ArrayList<>();

            for (int i = 0; i < count; i++) {

                String[] qa = pool.get(i);

                LocalDateTime asked = LocalDateTime.now()
                        .minusDays(rnd.nextInt(5, 90))
                        .minusMinutes(rnd.nextInt(0, 1440));

                ProductQuestion q = new ProductQuestion();
                q.setProduct(product);
                q.setUser(askers.get(rnd.nextInt(askers.size())));
                q.setQuestion(qa[0]);
                q.setAnswer(qa[1]);
                q.setAnsweredBy("Amihive Team");
                q.setStatus(ProductQuestion.ANSWERED);
                q.setCreatedAt(asked);
                q.setAnsweredAt(asked.plusHours(rnd.nextInt(1, 48)));

                rows.add(q);
            }

            questionRepository.saveAll(rows);

            products++;
            questions += rows.size();
        }

        log.info("Product Q&A seed done | products={} | questions={}", products, questions);
    }

    // ---------------------------------------------------------

    private List<String[]> poolFor(Product product) {

        String text = ((product.getName() == null ? "" : product.getName()) + " "
                + (product.getCategory() == null ? "" : product.getCategory())
                + " " + (product.getCatalogPath() == null ? "" : product.getCatalogPath()))
                .toLowerCase(Locale.ROOT);

        List<String[]> pool = new ArrayList<>(List.of(COMMON));

        if (text.contains("strap") || text.contains("band") || text.contains("accessor")) {
            pool.addAll(List.of(STRAP));
        } else if (text.contains("smart") || text.contains("fit")) {
            pool.addAll(List.of(SMART));
        } else {
            pool.addAll(List.of(ANALOG));
        }

        return pool;
    }

    private List<User> ensureDemoUsers() {

        List<User> users = new ArrayList<>();

        for (String[] d : DEMO_USERS) {

            User user = userRepository.findByEmail(d[1]).orElse(null);

            if (user == null) {
                user = new User(d[0], d[1], passwordEncoder.encode("Demo@12345"), d[2]);
                user = userRepository.save(user);
            }

            users.add(user);
        }

        return users;
    }
}