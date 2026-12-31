package ecommerce_backend.dto;

import ecommerce_backend.entity.Faq;

public class FaqResponse {

    private Long id;
    private String category;
    private String question;
    private String answer;
    private Integer displayOrder;

    public FaqResponse() {
    }

    public FaqResponse(Faq faq) {
        this.id = faq.getId();
        this.category = faq.getCategory();
        this.question = faq.getQuestion();
        this.answer = faq.getAnswer();
        this.displayOrder = faq.getDisplayOrder();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer displayOrder) { this.displayOrder = displayOrder; }
}