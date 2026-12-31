import React from "react";
import { motion } from "framer-motion";
import { FiMail, FiShield, FiSend, FiCheck } from "react-icons/fi";
import { MasterDropdown } from "../Universal";
import { TOPIC_OPTIONS } from "./HelpShared";

export default function HelpConciergeForm({
  contactName,
  setContactName,
  contactEmail,
  setContactEmail,
  contactSubject,
  setContactSubject,
  contactOrder,
  setContactOrder,
  contactMessage,
  setContactMessage,
  formSubmitted,
  setFormSubmitted,
  submitFeedback,
  inquirySubmitting = false,
  onSubmit,
}) {
  return (
    <section id="concierge-form" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 sm:mt-20">
      <div className="bg-white rounded-3xl border border-neutral-200/80 p-6 sm:p-10 shadow-lg relative overflow-hidden">
        {/* Top gold-to-petrol accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#123B3A] via-[#C7A66A] to-[#123B3A]" />

        <div className="text-center max-w-xl mx-auto mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123B3A]/10 text-[#123B3A] font-label-caps text-label-caps mb-2">
            <FiMail className="text-[#C7A66A]" />
            <span>DIRECT DISPATCH SUPPORT</span>
          </div>
          <h2 className="font-headline-md text-2xl sm:text-3xl font-bold text-neutral-900">
            Still Need Assistance?
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-2">
            Our horology concierge typically responds within 3 business hours. Leave your manifest details below.
          </p>
        </div>

        {formSubmitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-8 bg-[#0D2D2C] text-white rounded-2xl text-center shadow-inner"
          >
            <div className="w-14 h-14 rounded-full bg-[#C7A66A] text-[#0D2D2C] flex items-center justify-center text-3xl mx-auto mb-4 font-bold shadow-md">
              <FiCheck />
            </div>
            <h3 className="font-headline-md text-xl font-bold text-white mb-2">
              Inquiry Dispatched to Concierge
            </h3>
            <p className="text-xs sm:text-sm text-[#DDE9E4] max-w-md mx-auto mb-4">
              {submitFeedback || (
                <>
                  Thank you,{" "}
                  <span className="font-bold text-white">{contactName || "Patron"}</span>. Your inquiry has been registered. Replies will arrive in your Notifications inbox.
                </>
              )}
            </p>
            <button
              type="button"
              onClick={() => setFormSubmitted(false)}
              className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Send Another Inquiry
            </button>
          </motion.div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[#123B3A] focus:ring-2 focus:ring-[#123B3A]/15 text-sm outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[#123B3A] focus:ring-2 focus:ring-[#123B3A]/15 text-sm outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Topic Category
                </label>
                <MasterDropdown
                  options={TOPIC_OPTIONS}
                  value={contactSubject}
                  onChange={(val) => setContactSubject(val)}
                  fullWidth={true}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Order Manifest ID (Optional)
                </label>
                <input
                  type="text"
                  value={contactOrder}
                  onChange={(e) => setContactOrder(e.target.value)}
                  placeholder="Order ID (optional)"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[#123B3A] focus:ring-2 focus:ring-[#123B3A]/15 text-sm outline-none transition-all uppercase"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1.5">
                Your Message / Query *
              </label>
              <textarea
                rows={4}
                required
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="Provide details about your query or piece so our watchmakers can review..."
                className="w-full px-4 py-3 rounded-xl border border-neutral-300 focus:border-[#123B3A] focus:ring-2 focus:ring-[#123B3A]/15 text-sm outline-none transition-all resize-y"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-neutral-500">
                <FiShield className="text-[#123B3A] text-sm shrink-0" />
                <span>Your personal information is confidential and encrypted.</span>
              </div>

              <button
                type="submit"
                disabled={inquirySubmitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#123B3A] hover:bg-[#0D2D2C] active:scale-[0.99] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{inquirySubmitting ? "Dispatching..." : "Submit"}</span>
                <FiSend className={inquirySubmitting ? "animate-pulse" : ""} />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
