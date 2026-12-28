import "./Home.css";

function Home() {
  return (
    <section className="home-hero" id="home" dir="rtl">
      <div className="hero-content">
        <div className="hero-label">
          <span></span>
          قهوة من أرض اليمن
        </div>

        <h1>
          نُحيي القهوة اليمنية،
          <br />
          ونصنع لها مستقبلًا.
        </h1>

        <p>
          بدأت درر في 15 أكتوبر 2019 لاستعادة مكانة البن اليمني
          وإحياء محصول الموكا.
        </p>

        <div className="hero-buttons">
          <a className="primary-button" href="#products">
            تسوق الآن
            <span>←</span>
          </a>

          <a className="secondary-button" href="#about">
            اكتشف المزيد
          </a>
        </div>

        <div className="hero-features">
          <div className="feature">
            <span className="feature-icon">◯</span>
            <strong>جودة واهتمام</strong>
          </div>

          <div className="feature">
            <span className="feature-icon">⌁</span>
            <strong>تراث عريق</strong>
          </div>

          <div className="feature">
            <span className="feature-icon">◉</span>
            <strong>قهوة يمنية أصيلة</strong>
          </div>
        </div>
      </div>

      <div className="hero-image">
        <img src="/hero-cafe.jpg" alt="مقهى درر للقهوة المختصة" />
      </div>
    </section>
  );
}

export default Home;