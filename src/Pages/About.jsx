import "./About.css";

function About() {
  return (
    <section className="about-section" id="about" dir="rtl">
      <div className="about-image">
        <img src="/hero-cafe.jpg" alt="مقهى درر للقهوة المختصة" />
        <div className="about-year">
          <strong>2019</strong>
          <span>بداية الحكاية</span>
        </div>
      </div>

      <div className="about-content">
        <span className="section-label">من نحن</span>

        <h2>
          من أرض اليمن
          <br />
          بدأت حكاية دُرر
        </h2>

        <p>
          بدأت درر في 15 أكتوبر 2019 بهدف استعادة مكانة البن اليمني
          وإحياء محصول الموكا، وتقديم تجربة قهوة تجمع بين الأصالة والجودة.
        </p>

        <p>
          نختار منتجاتنا بعناية ونقدم القهوة المختصة والمشروبات والحلويات
          بأسلوب عصري يحافظ على الهوية اليمنية العريقة.
        </p>

        <div className="about-values">
          <div>
            <strong>قهوة يمنية</strong>
            <span>محاصيل مختارة بعناية</span>
          </div>

          <div>
            <strong>جودة عالية</strong>
            <span>تحضير احترافي ومتقن</span>
          </div>

          <div>
            <strong>تجربة أصيلة</strong>
            <span>روح يمنية بطابع عصري</span>
          </div>
        </div>

        <a href="#products" className="about-button">
          اكتشف منتجاتنا
          <span>←</span>
        </a>
      </div>
    </section>
  );
}

export default About;