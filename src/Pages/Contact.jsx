import "./Contact.css";
 function Contact() {
    return (
      <section id="contact" className="contact-section">
        <h2>تواصل معنا</h2>
        <p>يسعدنا تواصلك معنا لأي استفسار أو طلب.</p>
  
        <div className="contact-info">
          <p>📍 صنعاء - اليمن</p>
          <p>📞 <a href="tel:+967777000000">777 000 000</a></p>
          <p>✉️ <a href="mailto:durarcoffee@gmail.com">durarcoffee@gmail.com</a></p>
        </div>
      </section>
    );
  }
  
  export default Contact;