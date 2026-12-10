import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { pastReservations, products, type Product } from "./mockData";
import { businessInfo, productLegalInfo, purchaseSafety, serviceInfo } from "./serviceData";
import saltBreadImage from "./images/salt-bread.png";
import croissantImage from "./images/croissant.png";
import milkBreadImage from "./images/milk-bread.png";
import baguetteImage from "./images/baguette.png";
import angButterImage from "./images/ang-butter.png";
import redBeanBreadImage from "./images/red-bean-bread.png";
import storeMapImage from "./images/store-map.png";
import emptyReservationsImage from "./images/empty-reservations.png";
import connectionErrorImage from "./images/connection-error.png";
import notFoundImage from "./images/not-found.png";
import heroImage from "./images/social-preview.png";

const productImages: Record<string, string> = {
  salt: saltBreadImage,
  croissant: croissantImage,
  milk: milkBreadImage,
  baguette: baguetteImage,
  angbutter: angButterImage,
  redbean: redBeanBreadImage,
};
const heroImageAlt = "종이봉투와 픽업 상자에 담긴 크루아상, 소금빵, 우유식빵";
const storeMapAlt = `${serviceInfo.storeName} 위치 약도: ${serviceInfo.directions}`;

type Screen =
  | "홈"
  | "상세"
  | "상품"
  | "완료"
  | "메뉴"
  | "내 예약"
  | "매장"
  | "마이"
  | "회원가입"
  | "준비 중"
  | "이용약관"
  | "개인정보 처리방침"
  | "사업자 정보"
  | "없는 화면";
type NavLabel = "홈" | "메뉴" | "내 예약" | "매장" | "마이";
type Quantities = Record<string, number>;
type Reservation = {
  id: string;
  date: string;
  quantities: Quantities;
  pickupTime: string;
  status: "픽업 대기" | "픽업 완료";
};
type StoredUser = {
  email: string;
  password: string;
};

const won = (value: number) => `${value.toLocaleString("ko-KR")}원`;
const lastOrder = {
  ...pastReservations[0],
  quantities: Object.fromEntries(
    Object.entries(pastReservations[0].quantities).filter(([, count]) => count),
  ) as Record<string, number>,
};
const lastOrderItems = products.filter((product) => lastOrder.quantities[product.id]);
const lastOrderTotal = lastOrderItems.reduce(
  (sum, product) => sum + product.price * lastOrder.quantities[product.id],
  0,
);
const usersStorageKey = "bomvit_users";
const sessionStorageKey = "bomvit_session";
const practiceUser: StoredUser = {
  email: "test@example.com",
  password: "bomvit-bread-2026",
};

function initializeUsers() {
  if (typeof window === "undefined") return null;

  try {
    const storedUsers = window.localStorage.getItem(usersStorageKey);
    const users: StoredUser[] = storedUsers ? JSON.parse(storedUsers) : [];
    if (!Array.isArray(users) || users.length === 0) {
      window.localStorage.setItem(usersStorageKey, JSON.stringify([practiceUser]));
      return [practiceUser];
    }
    return users;
  } catch {
    return [practiceUser];
  }
}

function initializeSession() {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage.getItem(sessionStorageKey);
  } catch {
    return null;
  }
}

function Icon({
  name,
}: {
  name: "뒤로" | "닫기" | "홈" | "메뉴" | "예약" | "매장" | "마이" | "안내" | "위치" | "완료";
}) {
  const paths = {
    뒤로: <path d="M15 18l-6-6 6-6M9 12h10" />,
    닫기: <path d="M7 7l10 10M17 7L7 17" />,
    홈: <path d="M4 11l8-7 8 7v9H7v-6h10v6" />,
    메뉴: <path d="M5 7h14M5 12h14M5 17h14" />,
    예약: <path d="M6 4v3M18 4v3M5 9h14M6 6h12a2 2 0 012 2v11H4V8a2 2 0 012-2z" />,
    매장: <path d="M4 10h16l-2-5H6l-2 5zM6 10v10h12V10M9 20v-6h6v6" />,
    마이: (
      <>
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20c0-4 3-7 7-7s7 3 7 7" />
      </>
    ),
    안내: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
    위치: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1116 0z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    완료: <path d="M5 12l4 4L19 6" />,
  };

  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function TopBar({
  title,
  subtitle,
  onBack,
  action,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  action?: ReactNode;
}) {
  return (
    <header className="top-bar">
      {onBack && (
        <button className="icon-button" onClick={onBack} aria-label="이전 화면">
          <Icon name="뒤로" />
        </button>
      )}
      <div className="top-bar__copy">
        <h1 className="top-bar__title">{title}</h1>
        {subtitle && <p className="top-bar__sub">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button className="primary-button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button className="secondary-button" onClick={onClick}>
      {children}
    </button>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function moveWithinGroup(event: KeyboardEvent<HTMLButtonElement>) {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;

  const buttons = Array.from(
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
      "button:not(:disabled)",
    ) || [],
  );
  const currentIndex = buttons.indexOf(event.currentTarget);
  if (currentIndex < 0) return;

  event.preventDefault();
  const change = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
  buttons[(currentIndex + change + buttons.length) % buttons.length]?.focus();
}

function ProductVisual({ product }: { product: Product }) {
  const image = productImages[product.id];
  if (image) {
    return (
      <img
        className={`bread-tile bread-tile--${product.tile}`}
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
      />
    );
  }

  return (
    <span
      className={`bread-tile bread-tile--${product.tile}`}
      aria-label={`${product.name} 사진 자리`}
      role="img"
    />
  );
}

function HowItWorks() {
  return (
    <section className="how-it-works">
      <p className="section-title">픽업 예약 방법</p>
      <div className="how-it-works__grid">
        {[
          "빵을 골라주세요.",
          "픽업 시간을 선택해 주세요.",
          "매장에서 예약 번호를 말씀해 주세요.",
        ].map((copy, index) => (
          <Card className="how-it-works__step" key={copy}>
            <Badge>{index + 1}</Badge>
            <p>{copy}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function ProductLegalDetails({ product }: { product: Product }) {
  return (
    <div className="legal-details">
      <p className="card-title">{product.name}</p>
      {productLegalInfo[product.id]?.map(([label, value]) => (
        <div className="legal-row" key={label}>
          <span className="muted">{label}</span>
          <span>{value}</span>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  title,
  description,
  primaryAction,
  onPrimary,
  secondaryAction,
  onSecondary,
  image,
}: {
  title: string;
  description: string;
  primaryAction: string;
  onPrimary: () => void;
  secondaryAction?: string;
  onSecondary?: () => void;
  image?: string;
}) {
  return (
    <Card>
      <div className="card-inner empty-state">
        {image ? (
          <img className="state-illustration" src={image} alt="" />
        ) : (
          <span className="state-illustration" aria-hidden="true" />
        )}
        <p className="section-title">{title}</p>
        <p className="muted">{description}</p>
        <PrimaryButton onClick={onPrimary}>{primaryAction}</PrimaryButton>
        {secondaryAction && onSecondary && (
          <SecondaryButton onClick={onSecondary}>{secondaryAction}</SecondaryButton>
        )}
      </div>
    </Card>
  );
}

function LegalLinks({ onNavigate }: { onNavigate: (screen: Screen) => void }) {
  return (
    <div className="legal-links" aria-label="정책과 사업자 정보">
      <button className="text-button" onClick={() => onNavigate("이용약관")}>
        이용약관
      </button>
      <button
        className="text-button legal-links__privacy"
        onClick={() => onNavigate("개인정보 처리방침")}
      >
        개인정보 처리방침
      </button>
      <button className="text-button" onClick={() => onNavigate("사업자 정보")}>
        사업자 정보
      </button>
    </div>
  );
}

const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }
>(function Input({ label, error, ...props }, ref) {
  return (
    <label className="input-field">
      <span>{label}</span>
      <input className="input" ref={ref} {...props} />
      {error && <span className="field-error">{error}</span>}
    </label>
  );
});

function Modal({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement;

    const trapFocus = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        layerRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
        ) || [],
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", trapFocus);
    return () => {
      document.removeEventListener("keydown", trapFocus);
      returnFocusRef.current?.focus();
    };
  }, []);

  return (
    <>
      <button className="modal-overlay" onClick={onClose} aria-label="로그인 창 닫기" />
      <div
        className="modal-layer"
        role="dialog"
        aria-modal="true"
        aria-label="로그인"
        ref={layerRef}
      >
        <Card className="modal-card">{children}</Card>
      </div>
    </>
  );
}

function LoginModal({
  onClose,
  onSuccess,
  onSignup,
  users,
}: {
  onClose: () => void;
  onSuccess: (email: string) => void;
  onSignup: () => void;
  users: StoredUser[];
}) {
  const emailRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "로그인 - 봄빛 픽업";
    emailRef.current?.focus();
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice("");

    try {
      const matched = users.some(
        (user) => user.email === email.trim() && user.password === password,
      );
      if (!matched) {
        setError("이메일 또는 비밀번호가 맞지 않아요");
        return;
      }

      window.localStorage.setItem(sessionStorageKey, email.trim());
      setError("");
      onSuccess(email.trim());
    } catch {
      setError("정보를 저장하지 못했어요. 다시 시도해 주세요.");
    }
  };

  const showComingSoon = () => {
    setError("");
    setNotice("준비 중");
  };

  return (
    <Modal onClose={onClose}>
      <div className="modal-header">
        <h2 className="section-title">로그인하고 예약을 이어 가세요</h2>
        <button className="icon-button" onClick={onClose} aria-label="닫기">
          <Icon name="닫기" />
        </button>
      </div>
      <form className="login-form" onSubmit={submit}>
        <Input
          ref={emailRef}
          label="이메일"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
        <div className="password-field">
          <Input
            label="비밀번호"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          <button
            className="password-toggle"
            type="button"
            onClick={() => setShowPassword((current) => !current)}
          >
            {showPassword ? "숨기기" : "보기"}
          </button>
        </div>
        {error && <p className="form-error">{error}</p>}
        {notice && <p className="form-notice">{notice}</p>}
        <PrimaryButton>로그인</PrimaryButton>
        <div className="login-links">
          <button className="text-button" type="button" onClick={showComingSoon}>
            비밀번호를 잊으셨나요?
          </button>
          <button className="text-button" type="button" onClick={onSignup}>
            처음이신가요? 회원가입
          </button>
        </div>
      </form>
    </Modal>
  );
}

function SignupScreen({
  onBack,
  onComplete,
  onPolicyNavigate,
  users,
}: {
  onBack: () => void;
  onComplete: (user: StoredUser) => void;
  onPolicyNavigate: (screen: Screen) => void;
  users: StoredUser[];
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({ email: "", password: "" });

  const validateEmail = (value: string) => {
    const normalizedEmail = value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
    const alreadyJoined = users.some((user) => user.email === normalizedEmail);
    setErrors((current) => ({
      ...current,
      email: !valid
        ? "이메일 형식으로 입력해 주세요"
        : alreadyJoined
          ? "이미 가입한 이메일이에요. 로그인해주세요"
          : "",
    }));
    return valid && !alreadyJoined;
  };

  const validatePassword = (value: string) => {
    const valid = value.length >= 15;
    setErrors((current) => ({
      ...current,
      password: valid ? "" : "비밀번호는 15자 이상으로 입력해 주세요",
    }));
    return valid;
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailValid = validateEmail(email);
    const passwordValid = validatePassword(password);
    if (!emailValid || !passwordValid || !agreed) return;
    onComplete({ email: email.trim(), password });
  };

  return (
    <main className="screen screen--narrow signup-screen">
      <TopBar title="회원가입" onBack={onBack} />
      <div className="content">
        <Card>
          <form className="card-inner login-form" onSubmit={submit} noValidate>
            <Input
              label="이메일"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => validateEmail(email)}
              autoComplete="email"
              error={errors.email}
            />
            <div className="password-field">
              <Input
                label="비밀번호"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                onBlur={() => validatePassword(password)}
                autoComplete="new-password"
                error={errors.password}
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? "숨기기" : "보기"}
              </button>
            </div>
            <label className="consent">
              <input
                className="consent-checkbox"
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
              />
              <span>(필수) 이용약관과 개인정보 처리에 동의합니다</span>
            </label>
            <div className="signup-policy-links">
              <button
                className="text-button"
                type="button"
                onClick={() => onPolicyNavigate("이용약관")}
              >
                이용약관 보기
              </button>
              <button
                className="text-button legal-links__privacy"
                type="button"
                onClick={() => onPolicyNavigate("개인정보 처리방침")}
              >
                개인정보 처리방침 보기
              </button>
            </div>
            <PrimaryButton disabled={!agreed}>가입하고 예약 이어 가기</PrimaryButton>
          </form>
        </Card>
      </div>
    </main>
  );
}

function Badge({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <span className={`badge ${muted ? "badge--muted" : ""}`}>{children}</span>;
}

function Chip({
  children,
  selected,
  onClick,
}: {
  children: ReactNode;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={`chip ${selected ? "is-selected" : ""}`}
      onClick={onClick}
      onKeyDown={moveWithinGroup}
    >
      {children}
    </button>
  );
}

function BreadTile({ product }: { product: Product }) {
  return <ProductVisual product={product} />;
}

function ProductCard({
  product,
  onClick,
  menu = false,
  selected = false,
  selectableWhenSoldOut = false,
}: {
  product: Product;
  onClick: () => void;
  menu?: boolean;
  selected?: boolean;
  selectableWhenSoldOut?: boolean;
}) {
  return (
    <button
      className={`product-card ${menu ? "product-card--menu" : ""} ${
        selected ? "product-card--selected" : ""
      }`}
      onClick={onClick}
      disabled={!product.remaining && !selectableWhenSoldOut}
    >
      <BreadTile product={product} />
      <span className="product-copy">
        {!menu && (
          <span className="product-copy__top">
            <span className="category">{product.category}</span>
            <span>{won(product.price)}</span>
          </span>
        )}
        <strong className="product-name">{product.name}</strong>
        {menu && <span>{won(product.price)}</span>}
        <span className={product.remaining ? "remaining" : "sold-out"}>
          {product.remaining ? `남은 수량 ${product.remaining}` : "남은 수량 0 · 품절"}
        </span>
      </span>
    </button>
  );
}

function BottomNav({
  active,
  onNavigate,
}: {
  active?: NavLabel;
  onNavigate: (label: NavLabel) => void;
}) {
  const items = [
    { label: "홈" as const, display: "홈", icon: "홈" as const },
    { label: "메뉴" as const, display: "픽업 예약", icon: "메뉴" as const },
    { label: "내 예약" as const, display: "내 예약", icon: "예약" as const },
    { label: "매장" as const, display: "매장 찾기", icon: "매장" as const },
    { label: "마이" as const, display: "내 정보", icon: "마이" as const },
  ];

  return (
    <nav className="bottom-nav" aria-label="하단 메뉴">
      {items.map((item) => (
        <button
          className={`nav-button ${active === item.label ? "is-active" : ""}`}
          key={item.label}
          onClick={() => onNavigate(item.label)}
        >
          <Icon name={item.icon} />
          <span>{item.display}</span>
        </button>
      ))}
    </nav>
  );
}

function HomeScreen({
  email,
  inventory,
  onLogin,
  onMy,
  onSelect,
  onReorder,
  onChoose,
  onNavigate,
  onPolicyNavigate,
}: {
  email: string | null;
  inventory: Product[];
  onLogin: () => void;
  onMy: () => void;
  onSelect: (product: Product) => void;
  onReorder: () => void;
  onChoose: () => void;
  onNavigate: (label: NavLabel) => void;
  onPolicyNavigate: (screen: Screen) => void;
}) {
  return (
    <main className="screen">
      <TopBar
        title={serviceInfo.storeName}
        subtitle={serviceInfo.directions}
        action={
          <div className="top-bar__actions">
            <button className="text-button top-bar__account" onClick={email ? onMy : onLogin}>
              {email || "로그인"}
            </button>
            <button className="icon-button" aria-label="보관 규칙 안내">
              <Icon name="안내" />
            </button>
          </div>
        }
      />

      <div className="content">
        <Card className="home-hero">
          <img className="home-hero__image" src={heroImage} alt={heroImageAlt} />
          <div className="card-inner home-hero__content">
            <p className="section-title">오늘 구운 빵을 예약하고 정한 시간에 찾아가세요.</p>
            <div className="hero-facts">
              <p>{serviceInfo.address}</p>
              <p className="muted">다음 굽는 시간 {serviceInfo.nextBakeTime}</p>
            </div>
            <PrimaryButton onClick={onChoose}>픽업 예약하기</PrimaryButton>
          </div>
        </Card>

        <HowItWorks />

        <Card className="oven-card">
          <div className="card-inner">
            <p className="eyebrow">오늘의 오븐 현황</p>
            <p className="countdown">다음 굽는 시간까지 18분 남음</p>
            <p className="muted">따뜻하고 바삭한 빵이 곧 나와요.</p>
            <div className="oven-times">
              <div className="oven-time">
                <strong>1차 오븐</strong>
                <span>{serviceInfo.bakeTimes[0]}</span>
              </div>
              <div className="oven-time">
                <strong>2차 오븐</strong>
                <span>{serviceInfo.bakeTimes[1]}</span>
              </div>
              <div className="oven-time">
                <strong>3차 오븐</strong>
                <span>{serviceInfo.bakeTimes[2]}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-inner">
            <div className="reorder-head">
              <h2 className="card-title">지난 주문 그대로 예약</h2>
              <span className="category">단골 추천</span>
            </div>
            <div className="reorder-detail">
              <span className="muted">{lastOrder.date} 주문</span>
              <strong>
                {lastOrderItems
                  .map((product) => `${product.name} ${lastOrder.quantities[product.id]}개`)
                  .join(", ")}
              </strong>
              <div className="summary-row">
                <span>{lastOrder.pickupTime} 픽업</span>
                <strong>{won(lastOrderTotal)}</strong>
              </div>
            </div>
            <SecondaryButton onClick={onReorder}>10초 만에 이대로 다시 예약</SecondaryButton>
          </div>
        </Card>

        <section>
          <div className="section-heading">
            <div>
              <h2 className="section-title">오늘의 빵</h2>
              <p className="section-note">식사빵과 디저트 6종</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("메뉴")}>
              전체 보기
            </button>
          </div>
          <div className="product-list">
            {inventory.map((product) => (
              <ProductCard product={product} key={product.id} onClick={() => onSelect(product)} />
            ))}
          </div>
        </section>

        <LegalLinks onNavigate={onPolicyNavigate} />
      </div>

      <div className="sticky-actions">
        <PrimaryButton onClick={onChoose}>빵 골라서 바로 예약하기</PrimaryButton>
      </div>
      <BottomNav active="홈" onNavigate={onNavigate} />
    </main>
  );
}

function SiteHeader({
  active,
  email,
  onHome,
  onNavigate,
  onAccount,
}: {
  active?: NavLabel;
  email: string | null;
  onHome: () => void;
  onNavigate: (label: NavLabel) => void;
  onAccount: () => void;
}) {
  const items = [
    { label: "메뉴" as const, display: "픽업 예약" },
    { label: "내 예약" as const, display: "내 예약" },
    { label: "매장" as const, display: "매장 찾기" },
  ];

  return (
    <header className="desktop-header">
      <div className="desktop-container desktop-header__inner">
        <button className="desktop-brand" onClick={onHome}>
          봄빛 픽업
        </button>
        <nav className="desktop-menu" aria-label="주 메뉴">
          {items.map((item) => (
            <button
              className={`desktop-menu__button ${active === item.label ? "is-active" : ""}`}
              key={item.label}
              aria-current={active === item.label ? "page" : undefined}
              onClick={() => onNavigate(item.label)}
            >
              {item.display}
            </button>
          ))}
        </nav>
        <button
          className={`desktop-login ${active === "마이" ? "is-active" : ""}`}
          aria-current={active === "마이" ? "page" : undefined}
          onClick={onAccount}
        >
          {email || "로그인"}
        </button>
      </div>
    </header>
  );
}

function SiteFooter({ onPolicyNavigate }: { onPolicyNavigate: (screen: Screen) => void }) {
  const shortBusinessInfo = businessInfo.filter(([label]) =>
    ["대표자", "사업자등록번호", "통신판매업 신고번호", "전화"].includes(label),
  );

  return (
    <footer className="desktop-footer">
      <div className="desktop-container desktop-footer__inner">
        <div className="desktop-footer__summary">
          <p className="card-title">{serviceInfo.storeName}</p>
          <p className="muted">
            {serviceInfo.address} · 영업 {serviceInfo.hours}, {serviceInfo.closed}
          </p>
          <p className="muted desktop-footer__business">
            {shortBusinessInfo.map(([label, value]) => `${label} ${value}`).join(" · ")}
          </p>
        </div>
        <LegalLinks onNavigate={onPolicyNavigate} />
      </div>
    </footer>
  );
}

function DesktopHome({
  inventory,
  onSelect,
  onNavigate,
}: {
  inventory: Product[];
  onSelect: (product: Product) => void;
  onNavigate: (label: NavLabel) => void;
}) {
  return (
    <main className="desktop-home">
      <div className="desktop-container desktop-content">
        <section className="desktop-hero">
          <div className="desktop-hero__copy">
            <p className="eyebrow">
              {serviceInfo.storeName} · {serviceInfo.directions}
            </p>
            <h1 className="desktop-hero__title">
              오늘 구운 빵을 예약하고
              <br />
              정한 시간에 찾아가세요.
            </h1>
            <p className="muted">
              다음 굽는 시간 {serviceInfo.nextBakeTime} · 픽업 시간부터 30분 동안 보관해요.
            </p>
            <div className="desktop-hero__actions">
              <PrimaryButton onClick={() => onNavigate("메뉴")}>빵 고르고 예약하기</PrimaryButton>
              <SecondaryButton onClick={() => onNavigate("매장")}>매장 위치 보기</SecondaryButton>
            </div>
          </div>
          <img className="desktop-hero__image" src={heroImage} alt={heroImageAlt} />
        </section>

        <HowItWorks />

        <section>
          <div className="section-heading">
            <div>
              <h2 className="section-title">오늘의 빵</h2>
              <p className="section-note">식사빵과 디저트 {inventory.length}종</p>
            </div>
            <button className="text-button" onClick={() => onNavigate("메뉴")}>
              전체 메뉴 보기
            </button>
          </div>
          <div className="product-list product-grid">
            {inventory.map((product) => (
              <ProductCard
                menu
                product={product}
                key={product.id}
                onClick={() => onSelect(product)}
              />
            ))}
          </div>
        </section>

        <Card className="desktop-bake-card">
          <div className="desktop-bake-card__next">
            <p className="eyebrow">다음 굽는 시간</p>
            <p className="countdown">{serviceInfo.nextBakeTime}</p>
            <p className="muted">따뜻하고 바삭한 빵이 곧 나와요.</p>
          </div>
          <div className="desktop-bake-card__today">
            <p className="card-title">오늘 굽는 시간</p>
            <div className="bake-times">
              {serviceInfo.bakeTimes.map((time) => (
                <span
                  className={`oven-chip ${time === serviceInfo.nextBakeTime ? "is-selected" : ""}`}
                  key={time}
                >
                  {time}
                </span>
              ))}
            </div>
          </div>
        </Card>

        <Card className="desktop-store">
          <img className="map-image" src={storeMapImage} alt={storeMapAlt} loading="lazy" />
          <div className="desktop-store__information">
            <p className="section-title">매장에서 찾아가세요</p>
            <p>{serviceInfo.address}</p>
            <p className="muted">{serviceInfo.directions}</p>
            <p className="muted">
              영업 {serviceInfo.hours}, {serviceInfo.closed}
            </p>
            <SecondaryButton onClick={() => onNavigate("매장")}>매장 안내 자세히 보기</SecondaryButton>
          </div>
        </Card>
      </div>
    </main>
  );
}

function DetailScreen({
  inventory,
  initial,
  onBack,
  onReserve,
  onNavigate,
}: {
  inventory: Product[];
  initial: Quantities;
  onBack: () => void;
  onReserve: (quantities: Quantities, pickupTime: string) => void;
  onNavigate: (label: NavLabel) => void;
}) {
  const [quantities, setQuantities] = useState<Quantities>(initial);
  const [pickupTime, setPickupTime] = useState("");
  const [payment, setPayment] = useState("간편 카드");
  const selected = inventory.filter((product) => (quantities[product.id] || 0) > 0);
  const total = selected.reduce((sum, product) => sum + product.price * quantities[product.id], 0);

  const changeQuantity = (product: Product, change: number) => {
    const current = quantities[product.id] || 0;
    const next = Math.max(0, Math.min(product.remaining, current + change));
    setQuantities({ ...quantities, [product.id]: next });
  };

  return (
    <main className="screen">
      <TopBar title="예약하기" subtitle={serviceInfo.storeName} onBack={onBack} />

      <div className="content detail-layout">
        <div className="detail-main">
        <section>
          <div className="section-heading">
            <h2 className="section-title">픽업 시간 선택</h2>
            <span className="category">당일 픽업</span>
          </div>
          <div className="time-list">
            {serviceInfo.pickupTimes.map((time) => (
              <button
                className={`time-button ${pickupTime === time ? "is-selected" : ""}`}
                key={time}
                onClick={() => setPickupTime(time)}
                onKeyDown={moveWithinGroup}
              >
                <span>{time}</span>
                <span>{pickupTime === time ? "선택됨" : "선택"}</span>
              </button>
            ))}
          </div>
          <p className="notice">
            <Icon name="안내" />
            <span>픽업 시간 기준 30분 보관되며, 미수령 시 자동 취소·환불됩니다.</span>
          </p>
        </section>

        <section>
          <div className="section-heading">
            <h2 className="section-title">수량 선택</h2>
            <span className="category">남은 수량까지</span>
          </div>
          <div className="product-list">
            {inventory.map((product) => {
              const quantity = quantities[product.id] || 0;
              return (
                <div
                  className={`quantity-row ${product.remaining ? "" : "is-sold-out"}`}
                  key={product.id}
                >
                  <BreadTile product={product} />
                  <div className="product-copy">
                    <strong className="product-name">{product.name}</strong>
                    <span>{won(product.price)}</span>
                    <span className={product.remaining ? "remaining" : "sold-out"}>
                      {product.remaining
                        ? `${product.remaining}개 남음`
                        : "0개 남음 · 품절 선택 불가"}
                    </span>
                  </div>
                  <div className="quantity-control">
                    <button
                      className="quantity-button"
                      onClick={() => changeQuantity(product, -1)}
                      disabled={!quantity}
                      aria-label={`${product.name} 수량 줄이기`}
                    >
                      −
                    </button>
                    <span className="quantity-value">{quantity}</span>
                    <button
                      className="quantity-button"
                      onClick={() => changeQuantity(product, 1)}
                      disabled={!product.remaining || quantity >= product.remaining}
                      aria-label={`${product.name} 수량 늘리기`}
                    >
                      ＋
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <Card>
          <div className="card-inner detail-stack">
            <p className="section-title">상품 정보</p>
            {selected.length ? (
              selected.map((product) => <ProductLegalDetails product={product} key={product.id} />)
            ) : (
              <p className="muted">예약할 빵을 고르면 상품 정보를 확인할 수 있어요.</p>
            )}
          </div>
        </Card>

        <Card>
          <div className="card-inner detail-stack">
            <p className="section-title">취소·환불 안내</p>
            <p>픽업 시간부터 30분 동안 보관해요.</p>
            <p>30분이 지나면 자동 취소되며 전액 환불돼요.</p>
            <p>예약 취소 가능 기한: [예시] 픽업 시간 전까지</p>
            <p>알레르기 및 원재료 정보를 확인해 주세요.</p>
          </div>
        </Card>
        </div>

        <aside className="detail-aside">
        <Card>
          <div className="card-inner">
            <h2 className="section-title">결제 요약</h2>
            <div className="summary-list">
              {selected.length ? (
                selected.map((product) => (
                  <div className="summary-row" key={product.id}>
                    <span>
                      {product.name} {quantities[product.id]}개
                    </span>
                    <strong>{won(product.price * quantities[product.id])}</strong>
                  </div>
                ))
              ) : (
                <p className="muted">예약할 빵을 골라주세요.</p>
              )}
            </div>
            <div className="summary-row summary-total">
              <span>총 결제 금액</span>
              <strong>{won(total)}</strong>
            </div>
            <p className="card-title">간편결제 수단</p>
            <div className="payment-list">
              {["간편 카드", "네이버페이", "카카오페이"].map((method) => (
                <button
                  className={`payment-button ${payment === method ? "is-selected" : ""}`}
                  key={method}
                  onClick={() => setPayment(method)}
                >
                  {method}
                </button>
              ))}
            </div>
            <p className="notice">
              <span>구매안전서비스: {purchaseSafety}</span>
            </p>
            <div className="desktop-only-block">
              <PrimaryButton
                disabled={!pickupTime || !total}
                onClick={() => onReserve(quantities, pickupTime)}
              >
                {won(total)} 결제하고 예약하기
              </PrimaryButton>
            </div>
          </div>
        </Card>
        </aside>
      </div>

      <div className="sticky-actions sticky-actions--mobile-only">
        <PrimaryButton
          disabled={!pickupTime || !total}
          onClick={() => onReserve(quantities, pickupTime)}
        >
          {won(total)} 결제하고 예약하기
        </PrimaryButton>
      </div>
      <BottomNav onNavigate={onNavigate} />
    </main>
  );
}

function ProductDetailScreen({
  product,
  inventory,
  onBack,
  onReserve,
  onNavigate,
}: {
  product: Product;
  inventory: Product[];
  onBack: () => void;
  onReserve: (quantities: Quantities, pickupTime: string) => void;
  onNavigate: (label: NavLabel) => void;
}) {
  const [quantities, setQuantities] = useState<Quantities>({
    [product.id]: product.remaining ? 1 : 0,
  });
  const [pickupTime, setPickupTime] = useState("");
  const [payment, setPayment] = useState("간편 카드");
  const [addonOpen, setAddonOpen] = useState(false);
  const selected = inventory.filter((item) => (quantities[item.id] || 0) > 0);
  const total = selected.reduce((sum, item) => sum + item.price * quantities[item.id], 0);
  const others = inventory.filter((item) => item.id !== product.id);
  const addedCount = others.filter((item) => (quantities[item.id] || 0) > 0).length;
  const canReserve = Boolean(pickupTime && total);
  const image = productImages[product.id];

  const changeQuantity = (item: Product, change: number) => {
    const current = quantities[item.id] || 0;
    const next = Math.max(0, Math.min(item.remaining, current + change));
    setQuantities({ ...quantities, [item.id]: next });
  };

  const quantityControl = (item: Product) => {
    const quantity = quantities[item.id] || 0;
    return (
      <div className="quantity-control">
        <button
          className="quantity-button"
          onClick={() => changeQuantity(item, -1)}
          disabled={!quantity}
          aria-label={`${item.name} 수량 줄이기`}
        >
          −
        </button>
        <span className="quantity-value" aria-live="polite">
          {quantity}
        </span>
        <button
          className="quantity-button"
          onClick={() => changeQuantity(item, 1)}
          disabled={!item.remaining || quantity >= item.remaining}
          aria-label={`${item.name} 수량 늘리기`}
        >
          ＋
        </button>
      </div>
    );
  };

  const reserveButton = (
    <PrimaryButton disabled={!canReserve} onClick={() => onReserve(quantities, pickupTime)}>
      {won(total)} 결제하고 예약하기
    </PrimaryButton>
  );

  return (
    <main className="screen">
      <TopBar title="빵 예약" subtitle={serviceInfo.storeName} onBack={onBack} />

      <div className="content product-detail">
        <section className="product-detail__top">
          {image ? (
            <img className="product-detail__image" src={image} alt={`${product.name} 사진`} />
          ) : (
            <span className={`product-detail__image bread-tile--${product.tile}`} aria-hidden="true" />
          )}

          <Card className="product-detail__buy">
            <div className="card-inner detail-stack">
              <div className="detail-stack product-detail__head">
                <span className="category">{product.category}</span>
                <h2 className="product-detail__name">{product.name}</h2>
                <p className="product-detail__price">{won(product.price)}</p>
                <p className={product.remaining ? "remaining" : "sold-out"}>
                  {product.remaining ? `오늘 남은 수량 ${product.remaining}개` : "오늘 남은 수량 0 · 품절"}
                </p>
              </div>

              {product.remaining ? (
                <>
                  <div className="detail-stack">
                    <h3 className="card-title">픽업 시간</h3>
                    <div className="pickup-times">
                      {serviceInfo.pickupTimes.map((time) => (
                        <button
                          className={`time-button ${pickupTime === time ? "is-selected" : ""}`}
                          key={time}
                          aria-pressed={pickupTime === time}
                          onClick={() => setPickupTime(time)}
                          onKeyDown={moveWithinGroup}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                    {!pickupTime && <p className="muted">픽업 시간을 골라 주세요.</p>}
                  </div>

                  <div className="quantity-line">
                    <h3 className="card-title">수량</h3>
                    {quantityControl(product)}
                  </div>

                  <div className="summary-list">
                    {selected.map((item) => (
                      <div className="summary-row" key={item.id}>
                        <span>
                          {item.name} {quantities[item.id]}개
                        </span>
                        <span>{won(item.price * quantities[item.id])}</span>
                      </div>
                    ))}
                  </div>
                  <div className="summary-row summary-total">
                    <span>총 결제 금액</span>
                    <strong>{won(total)}</strong>
                  </div>

                  <div className="detail-stack">
                    <h3 className="card-title">간편결제 수단</h3>
                    <div className="payment-list product-detail__payments">
                      {["간편 카드", "네이버페이", "카카오페이"].map((method) => (
                        <button
                          className={`payment-button ${payment === method ? "is-selected" : ""}`}
                          key={method}
                          aria-pressed={payment === method}
                          onClick={() => setPayment(method)}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                  </div>

                  <p className="notice">
                    <Icon name="안내" />
                    <span>픽업 시간부터 30분 동안 보관하고, 지나면 자동 취소·전액 환불돼요.</span>
                  </p>
                  <div className="desktop-only-block">{reserveButton}</div>
                </>
              ) : (
                <>
                  <p className="notice">
                    <Icon name="안내" />
                    <span>
                      오늘 준비한 수량이 모두 예약되었어요. 다음 굽는 시간은 {serviceInfo.nextBakeTime}이에요.
                    </span>
                  </p>
                  <SecondaryButton onClick={() => onNavigate("메뉴")}>다른 빵 보기</SecondaryButton>
                </>
              )}
            </div>
          </Card>
        </section>

        {product.remaining > 0 && (
          <details
            className="card addon-panel"
            onToggle={(event) => setAddonOpen(event.currentTarget.open)}
          >
            <summary className="addon-panel__summary">
              <span>
                함께 예약할 빵 추가 <span className="muted">(선택)</span>
              </span>
              <span className="muted">{addedCount ? `${addedCount}종 추가됨 · ` : ""}
                {addonOpen ? "접기" : "펼치기"}</span>
            </summary>
            <div className="product-list addon-panel__list">
              {others.map((item) => (
                <div className={`quantity-row ${item.remaining ? "" : "is-sold-out"}`} key={item.id}>
                  <BreadTile product={item} />
                  <div className="product-copy">
                    <strong className="product-name">{item.name}</strong>
                    <span>{won(item.price)}</span>
                    <span className={item.remaining ? "remaining" : "sold-out"}>
                      {item.remaining ? `${item.remaining}개 남음` : "품절"}
                    </span>
                  </div>
                  {quantityControl(item)}
                </div>
              ))}
            </div>
          </details>
        )}

        <section className="product-detail__info">
          <Card>
            <div className="card-inner detail-stack">
              <h2 className="section-title">상품 정보</h2>
              {(selected.length ? selected : [product]).map((item) => (
                <ProductLegalDetails product={item} key={item.id} />
              ))}
            </div>
          </Card>
          <Card>
            <div className="card-inner detail-stack">
              <h2 className="section-title">취소·환불 안내</h2>
              <p>픽업 시간부터 30분 동안 보관해요.</p>
              <p>30분이 지나면 자동 취소되며 전액 환불돼요.</p>
              <p>예약 취소 가능 기한: [예시] 픽업 시간 전까지</p>
              <p>알레르기 및 원재료 정보를 확인해 주세요.</p>
              <p>구매안전서비스: {purchaseSafety}</p>
            </div>
          </Card>
        </section>
      </div>

      {product.remaining > 0 && (
        <div className="sticky-actions sticky-actions--mobile-only">{reserveButton}</div>
      )}
      <BottomNav active="메뉴" onNavigate={onNavigate} />
    </main>
  );
}

const qrPattern = [
  1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1,
  0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1,
];

function CompleteScreen({
  inventory,
  quantities,
  pickupTime,
  reservationNumber,
  onBack,
  onHome,
  onNavigate,
}: {
  inventory: Product[];
  quantities: Quantities;
  pickupTime: string;
  reservationNumber: string;
  onBack: () => void;
  onHome: () => void;
  onNavigate: (label: NavLabel) => void;
}) {
  const selected = inventory.filter((product) => (quantities[product.id] || 0) > 0);
  const total = selected.reduce((sum, product) => sum + product.price * quantities[product.id], 0);

  return (
    <main className="screen">
      <TopBar
        title="예약 완료"
        onBack={onBack}
        action={
          <button className="icon-button" onClick={onHome} aria-label="홈으로 닫기">
            <Icon name="닫기" />
          </button>
        }
      />

      <div className="content complete-layout">
        <div className="success-message">
          <strong>갓 구운 빵 픽업 예약이 완료되었습니다!</strong>
          <span className="muted">매장에서 따뜻하게 포장해 준비할게요.</span>
        </div>

        <Card className="pass-card">
          <p className="pass-label">카운터 제시용 예약 번호</p>
          <p className="reservation-number">{reservationNumber}</p>
          <p>직원에게 예약 번호와 코드를 보여주세요.</p>
          <div className="qr-code" aria-label="스캔용 코드">
            {qrPattern.map((cell, index) => (
              <span className={`qr-cell ${cell ? "" : "is-empty"}`} key={index} />
            ))}
          </div>
          <p className="muted">스캔용 코드</p>
        </Card>

        <Card>
          <div className="card-inner">
            <h2 className="card-title">픽업 안내 및 보관 타이머</h2>
            <p className="countdown">픽업 예정 시각 기준 30분간 보관</p>
            <p>{pickupTime}</p>
            <p className="notice notice--danger">30분 경과 시 자동 취소되며 전액 환불됩니다.</p>
          </div>
        </Card>

        <Card>
          <div className="card-inner detail-stack">
            <h2 className="section-title">주문·매장 요약 정보</h2>
            {selected.map((product) => (
              <div className="summary-row" key={product.id}>
                <span>
                  {product.name} {quantities[product.id]}개
                </span>
                <strong>{won(product.price * quantities[product.id])}</strong>
              </div>
            ))}
            <div className="summary-row summary-total">
              <span>총 결제 금액</span>
              <strong>{won(total)}</strong>
            </div>
            <div className="store-info">
              <h3 className="card-title">{serviceInfo.storeName}</h3>
              <p>{serviceInfo.address}</p>
              <p className="muted">{serviceInfo.directions}</p>
              <p className="muted">
                영업 {serviceInfo.hours}, {serviceInfo.closed}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="sticky-actions">
        <PrimaryButton>예약번호 크게 보기</PrimaryButton>
        <div className="action-grid">
          <SecondaryButton onClick={onHome}>홈으로</SecondaryButton>
          <SecondaryButton onClick={() => onNavigate("내 예약")}>내 예약 보기</SecondaryButton>
        </div>
      </div>
      <BottomNav onNavigate={onNavigate} />
    </main>
  );
}

function MenuScreen({
  inventory,
  onSelect,
  onNavigate,
}: {
  inventory: Product[];
  onSelect: (product: Product) => void;
  onNavigate: (label: NavLabel) => void;
}) {
  const [category, setCategory] = useState<"전체" | Product["category"]>("전체");
  const visibleProducts = inventory.filter(
    (product) => category === "전체" || product.category === category,
  );

  return (
    <main className="screen screen--nav-only">
      <TopBar title="메뉴" />
      <div className="filter-sticky">
        {(["전체", "식사빵", "디저트"] as const).map((item) => (
          <Chip key={item} selected={category === item} onClick={() => setCategory(item)}>
            {item}
          </Chip>
        ))}
      </div>
      <div className="content">
        {visibleProducts.length ? (
          <div className="product-list product-grid">
            {visibleProducts.map((product) => (
              <ProductCard
                menu
                product={product}
                key={product.id}
                onClick={() => onSelect(product)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="이 분류에 표시할 빵이 없어요."
            description="전체 메뉴에서 지금 예약할 수 있는 빵을 확인해 주세요."
            primaryAction="전체 보기"
            onPrimary={() => setCategory("전체")}
          />
        )}
      </div>
      <BottomNav active="메뉴" onNavigate={onNavigate} />
    </main>
  );
}

function ReservationCard({
  reservation,
  onReorder,
}: {
  reservation: Reservation;
  onReorder: (quantities: Quantities) => void;
}) {
  const selected = products.filter((product) => reservation.quantities[product.id]);

  return (
    <Card>
      <div className="card-inner reservation-card">
        <div className="reorder-head">
          <strong>{reservation.date}</strong>
          <Badge muted={reservation.status === "픽업 완료"}>{reservation.status}</Badge>
        </div>
        <div className="detail-stack">
          {selected.map((product) => (
            <p key={product.id}>
              {product.name} {reservation.quantities[product.id]}개
            </p>
          ))}
          <p className="muted">{reservation.pickupTime} 픽업</p>
        </div>
        <SecondaryButton onClick={() => onReorder(reservation.quantities)}>
          다시 예약
        </SecondaryButton>
      </div>
    </Card>
  );
}

function ReservationsScreen({
  currentReservations,
  onReorder,
  onNavigate,
}: {
  currentReservations: Reservation[];
  onReorder: (quantities: Quantities) => void;
  onNavigate: (label: NavLabel) => void;
}) {
  const [tab, setTab] = useState<"예약 중" | "지난 예약">("예약 중");
  const reservations: Reservation[] =
    tab === "예약 중"
      ? currentReservations
      : pastReservations.map((reservation) => ({
          ...reservation,
          quantities: Object.fromEntries(
            Object.entries(reservation.quantities).filter(([, count]) => count),
          ) as Quantities,
        }));

  return (
    <main className="screen screen--nav-only">
      <TopBar title="내 예약" />
      <div className="content">
        <div className="tab-list">
          {(["예약 중", "지난 예약"] as const).map((item) => (
            <Chip key={item} selected={tab === item} onClick={() => setTab(item)}>
              {item}
            </Chip>
          ))}
        </div>
        <div className="reservation-list">
          {reservations.length ? (
            reservations.map((reservation) => (
              <ReservationCard
                reservation={reservation}
                key={reservation.id}
                onReorder={onReorder}
              />
            ))
          ) : (
            <EmptyState
              title="예약 중인 내역이 없어요."
              description="지금 예약할 수 있는 빵을 둘러보세요."
              image={emptyReservationsImage}
              primaryAction="픽업 예약 보기"
              onPrimary={() => onNavigate("메뉴")}
              secondaryAction="매장 찾기"
              onSecondary={() => onNavigate("매장")}
            />
          )}
        </div>
      </div>
      <BottomNav active="내 예약" onNavigate={onNavigate} />
    </main>
  );
}

function StoreScreen({ onNavigate }: { onNavigate: (label: NavLabel) => void }) {
  return (
    <main className="screen screen--nav-only">
      <TopBar title="매장" />
      <div className="content store-layout">
        <img className="map-image" src={storeMapImage} alt={storeMapAlt} />

        <Card>
          <div className="card-inner detail-stack">
            <h2 className="card-title">주소</h2>
            <p>{serviceInfo.address}</p>
            <p className="muted">{serviceInfo.directions}</p>
          </div>
        </Card>

        <Card>
          <div className="card-inner detail-stack">
            <h2 className="card-title">영업</h2>
            <p>{serviceInfo.hours}</p>
            <p className="muted">{serviceInfo.closed}</p>
          </div>
        </Card>

        <Card>
          <div className="card-inner">
            <h2 className="card-title">오늘 굽는 시간</h2>
            <div className="bake-times">
              {serviceInfo.bakeTimes.map((time) => (
                <span
                  className={`oven-chip ${time === serviceInfo.nextBakeTime ? "is-selected" : ""}`}
                  key={time}
                >
                  {time}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>
      <BottomNav active="매장" onNavigate={onNavigate} />
    </main>
  );
}

function MyScreen({
  email,
  onLogout,
  onNavigate,
  onError,
  onPolicyNavigate,
}: {
  email: string;
  onLogout: () => void;
  onNavigate: (label: NavLabel) => void;
  onError: (message: string) => void;
  onPolicyNavigate: (screen: Screen) => void;
}) {
  const alarmStorageKey = `bomvit_alarm_${email}`;
  const [alarmEnabled, setAlarmEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(alarmStorageKey) === "켜짐";
    } catch {
      return false;
    }
  });

  const updateAlarm = (enabled: boolean) => {
    setAlarmEnabled(enabled);
    try {
      window.localStorage.setItem(alarmStorageKey, enabled ? "켜짐" : "꺼짐");
    } catch {
      onError("정보를 저장하지 못했어요. 다시 시도해 주세요.");
    }
  };

  return (
    <main className="screen screen--nav-only screen--narrow">
      <TopBar title="마이" />
      <div className="content">
        <Card>
          <div className="card-inner detail-stack">
            <h2 className="card-title">내 정보</h2>
            <p>{email}</p>
          </div>
        </Card>

        <Card>
          <div className="card-inner detail-stack">
            <h2 className="card-title">갓 구운 빵 알림 받기</h2>
            <div className="tab-list">
              <Chip selected={alarmEnabled} onClick={() => updateAlarm(true)}>
                켜기
              </Chip>
              <Chip selected={!alarmEnabled} onClick={() => updateAlarm(false)}>
                끄기
              </Chip>
            </div>
          </div>
        </Card>

        <Card>
          <div className="card-inner detail-stack">
            <p className="card-title">정책과 사업자 정보</p>
            <LegalLinks onNavigate={onPolicyNavigate} />
          </div>
        </Card>

        <SecondaryButton onClick={onLogout}>로그아웃</SecondaryButton>
      </div>
      <BottomNav active="마이" onNavigate={onNavigate} />
    </main>
  );
}

function PrepareScreen({ onNavigate }: { onNavigate: (label: NavLabel) => void }) {
  return (
    <main className="screen screen--nav-only screen--narrow">
      <TopBar title="준비 중" />
      <div className="content">
        <EmptyState
          title="아직 준비 중이에요."
          description="홈에서 지금 예약할 수 있는 빵을 확인해 주세요."
          primaryAction="홈으로"
          onPrimary={() => onNavigate("홈")}
        />
      </div>
      <BottomNav active="마이" onNavigate={onNavigate} />
    </main>
  );
}

function InformationScreen({
  screen,
  onBack,
}: {
  screen: "이용약관" | "개인정보 처리방침" | "사업자 정보";
  onBack: () => void;
}) {
  return (
    <main className="screen screen--narrow information-screen">
      <TopBar title={screen} onBack={onBack} />
      <div className="content">
        <Card>
          <div className="card-inner detail-stack">
            {screen === "이용약관" && (
              <>
                <p className="section-title">이용약관</p>
                <p>[예시] 이용약관 본문은 운영 정책 확정 후 교체해 주세요.</p>
                <p>호스팅 제공자: [예시] 호스팅 제공자명</p>
                <p>사업자정보 확인: [예시] 실제 연결 주소 입력</p>
              </>
            )}
            {screen === "개인정보 처리방침" && (
              <>
                <p className="section-title">개인정보 처리방침</p>
                <p>[예시] 개인정보 처리방침 본문은 운영 정책 확정 후 교체해 주세요.</p>
                <p>수집 항목: [예시] 이메일</p>
                <p>보관 기간: [예시] 운영 정책에 따른 기간 입력</p>
              </>
            )}
            {screen === "사업자 정보" && (
              <>
                <p className="section-title">사업자 정보</p>
                {businessInfo.map(([label, value]) => (
                  <div className="legal-row" key={label}>
                    <span className="muted">{label}</span>
                    <span>{value}</span>
                  </div>
                ))}
                <div className="legal-row">
                  <span className="muted">구매안전서비스</span>
                  <span>{purchaseSafety}</span>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}

function NotFoundScreen({
  onHome,
  onMenu,
  onStore,
}: {
  onHome: () => void;
  onMenu: () => void;
  onStore: () => void;
}) {
  return (
    <main className="screen screen--narrow not-found-screen">
      <div className="content">
        <EmptyState
          title="페이지를 찾을 수 없어요."
          description="요청한 화면이 없거나 이동했어요."
          primaryAction="홈으로"
          onPrimary={onHome}
          image={notFoundImage}
          secondaryAction="픽업 예약 보기"
          onSecondary={onMenu}
        />
        <SecondaryButton onClick={onStore}>매장 찾기</SecondaryButton>
      </div>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>(() =>
    typeof window !== "undefined" && window.location.pathname !== "/" ? "없는 화면" : "홈",
  );
  const [previousScreen, setPreviousScreen] = useState<Screen>("홈");
  const [productId, setProductId] = useState("");
  const [productOrigin, setProductOrigin] = useState<Screen>("홈");
  const [informationOrigin, setInformationOrigin] = useState<Screen>("홈");
  const [quantities, setQuantities] = useState<Quantities>({});
  const [pickupTime, setPickupTime] = useState("");
  const [reservationNumber, setReservationNumber] = useState("A-101");
  const [stock, setStock] = useState<Quantities>(
    Object.fromEntries(products.map((product) => [product.id, product.remaining])),
  );
  const [currentReservations, setCurrentReservations] = useState<Reservation[]>([]);
  const [users, setUsers] = useState<StoredUser[]>(() => initializeUsers() || [practiceUser]);
  const [sessionEmail, setSessionEmail] = useState<string | null>(initializeSession);
  const [loginOpen, setLoginOpen] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [signupOrigin, setSignupOrigin] = useState<Screen>("홈");
  const nextReservation = useRef(101);
  const pendingAction = useRef<(() => void) | null>(null);
  const inventory = products.map((product) => ({
    ...product,
    remaining: stock[product.id],
  }));

  useEffect(() => {
    const titles: Record<Screen, string> = {
      홈: "홈 - 봄빛 픽업",
      상세: "예약하기 - 봄빛 픽업",
      상품: `${products.find((product) => product.id === productId)?.name || "빵"} 예약 - 봄빛 픽업`,
      완료: "예약 완료 - 봄빛 픽업",
      메뉴: "픽업 예약 - 봄빛 픽업",
      "내 예약": "내 예약 - 봄빛 픽업",
      매장: "매장 찾기 - 봄빛 픽업",
      마이: "내 정보 - 봄빛 픽업",
      회원가입: "회원가입 - 봄빛 픽업",
      "준비 중": "준비 중 - 봄빛 픽업",
      이용약관: "이용약관 - 봄빛 픽업",
      "개인정보 처리방침": "개인정보 처리방침 - 봄빛 픽업",
      "사업자 정보": "사업자 정보 - 봄빛 픽업",
      "없는 화면": "페이지를 찾을 수 없음 - 봄빛 픽업",
    };
    document.title = titles[screen];
    window.scrollTo(0, 0);
  }, [screen, productId]);

  const activeNav: NavLabel | undefined =
    screen === "메뉴" || screen === "상세" || screen === "상품" || screen === "완료"
      ? "메뉴"
      : screen === "내 예약" || screen === "매장" || screen === "마이"
        ? screen
        : undefined;

  const goHome = () => {
    setScreen("홈");
    setQuantities({});
    setPickupTime("");
  };

  const performNavigation = (label: NavLabel) => {
    if (label === "홈") {
      goHome();
      return;
    }
    setScreen(label);
  };

  const openInformation = (nextScreen: Screen) => {
    setInformationOrigin(screen);
    setScreen(nextScreen);
  };

  const requireAuth = (action: () => void) => {
    if (sessionEmail) {
      action();
      return;
    }
    pendingAction.current = action;
    setLoginOpen(true);
  };

  const navigate = (label: NavLabel) => {
    if (label === "내 예약" || label === "마이") {
      requireAuth(() => performNavigation(label));
      return;
    }
    performNavigation(label);
  };

  const openDetail = (next: Quantities, from: Screen = screen) => {
    const available = Object.fromEntries(
      Object.entries(next).map(([id, quantity]) => [id, Math.min(quantity, stock[id] || 0)]),
    );
    setPreviousScreen(from);
    setQuantities(available);
    setScreen("상세");
  };

  const openProduct = (product: Product, from: Screen = screen) => {
    setProductOrigin(from);
    setProductId(product.id);
    setScreen("상품");
  };

  const reserve = (nextQuantities: Quantities, nextPickupTime: string, stayOnHome = false) => {
    const nextNumber = nextReservation.current;
    const nextReservationNumber = `A-${nextNumber}`;
    const reserved = Object.fromEntries(
      Object.entries(nextQuantities).filter(([, quantity]) => quantity > 0),
    );
    setStock((current) =>
      Object.fromEntries(
        Object.entries(current).map(([id, remaining]) => [
          id,
          Math.max(0, remaining - (reserved[id] || 0)),
        ]),
      ),
    );
    setCurrentReservations((current) => [
      {
        id: `예약-${nextNumber}`,
        date: "오늘",
        quantities: reserved,
        pickupTime: nextPickupTime,
        status: "픽업 대기",
      },
      ...current,
    ]);
    setQuantities(reserved);
    setPickupTime(nextPickupTime);
    setReservationNumber(nextReservationNumber);
    nextReservation.current += 1;
    if (!stayOnHome) {
      setPreviousScreen(screen === "상품" ? "상품" : "상세");
      setScreen("완료");
    }
    return nextReservationNumber;
  };

  return (
    <div className={`app-shell ${screen === "홈" ? "app-shell--home" : ""}`}>
      <SiteHeader
        active={activeNav}
        email={sessionEmail}
        onHome={goHome}
        onNavigate={navigate}
        onAccount={() => (sessionEmail ? navigate("마이") : setLoginOpen(true))}
      />
      {globalError && (
        <div className="global-error" role="alert">
          <img className="global-error__image" src={connectionErrorImage} alt="" />
          <p>{globalError}</p>
          <button className="text-button" onClick={() => setGlobalError("")}>
            닫기
          </button>
        </div>
      )}
      {screen === "홈" && (
        <>
          <div className="mobile-app">
            <HomeScreen
              email={sessionEmail}
              inventory={inventory}
              onLogin={() => setLoginOpen(true)}
              onMy={() => navigate("마이")}
              onSelect={(product) => openProduct(product, "홈")}
              onReorder={() => requireAuth(() => openDetail(lastOrder.quantities, "홈"))}
              onChoose={() => navigate("메뉴")}
              onNavigate={navigate}
              onPolicyNavigate={openInformation}
            />
          </div>
          <div className="desktop-app">
            <DesktopHome
              inventory={inventory}
              onSelect={(product) => openProduct(product, "홈")}
              onNavigate={navigate}
            />
          </div>
        </>
      )}
      {screen === "상세" && (
        <DetailScreen
          key={`${previousScreen}-${JSON.stringify(quantities)}-${JSON.stringify(stock)}`}
          inventory={inventory}
          initial={quantities}
          onBack={() => setScreen(previousScreen)}
          onReserve={(nextQuantities, nextPickupTime) =>
            requireAuth(() => reserve(nextQuantities, nextPickupTime))
          }
          onNavigate={navigate}
        />
      )}
      {screen === "상품" && inventory.some((product) => product.id === productId) && (
        <ProductDetailScreen
          key={`${productId}-${JSON.stringify(stock)}`}
          product={inventory.find((product) => product.id === productId) || inventory[0]}
          inventory={inventory}
          onBack={() => setScreen(productOrigin)}
          onReserve={(nextQuantities, nextPickupTime) =>
            requireAuth(() => reserve(nextQuantities, nextPickupTime))
          }
          onNavigate={navigate}
        />
      )}
      {screen === "완료" && (
        <CompleteScreen
          inventory={products}
          quantities={quantities}
          pickupTime={pickupTime}
          reservationNumber={reservationNumber}
          onBack={() => setScreen(previousScreen)}
          onHome={goHome}
          onNavigate={navigate}
        />
      )}
      {screen === "메뉴" && (
        <MenuScreen
          inventory={inventory}
          onSelect={(product) => openProduct(product, "메뉴")}
          onNavigate={navigate}
        />
      )}
      {screen === "내 예약" && (
        <ReservationsScreen
          currentReservations={currentReservations}
          onReorder={(next) => openDetail(next, "내 예약")}
          onNavigate={navigate}
        />
      )}
      {screen === "매장" && <StoreScreen onNavigate={navigate} />}
      {screen === "마이" && sessionEmail && (
        <MyScreen
          email={sessionEmail}
          onLogout={() => {
            try {
              window.localStorage.removeItem(sessionStorageKey);
              setSessionEmail(null);
              goHome();
            } catch {
              setGlobalError("정보를 저장하지 못했어요. 다시 시도해 주세요.");
            }
          }}
          onNavigate={navigate}
          onError={setGlobalError}
          onPolicyNavigate={openInformation}
        />
      )}
      {screen === "회원가입" && (
        <SignupScreen
          users={users}
          onPolicyNavigate={openInformation}
          onBack={() => {
            setScreen(signupOrigin);
            setLoginOpen(true);
          }}
          onComplete={(user) => {
            const nextUsers = [...users, user];
            const action = pendingAction.current;
            try {
              setUsers(nextUsers);
              window.localStorage.setItem(usersStorageKey, JSON.stringify(nextUsers));
              window.localStorage.setItem(sessionStorageKey, user.email);
              setSessionEmail(user.email);
              pendingAction.current = null;
              action ? action() : setScreen(signupOrigin);
            } catch {
              setGlobalError("정보를 저장하지 못했어요. 다시 시도해 주세요.");
            }
          }}
        />
      )}
      {screen === "준비 중" && <PrepareScreen onNavigate={navigate} />}
      {(screen === "이용약관" || screen === "개인정보 처리방침" || screen === "사업자 정보") && (
        <InformationScreen screen={screen} onBack={() => setScreen(informationOrigin)} />
      )}
      {screen === "없는 화면" && (
        <NotFoundScreen
          onHome={goHome}
          onMenu={() => setScreen("메뉴")}
          onStore={() => setScreen("매장")}
        />
      )}
      {loginOpen && (
        <LoginModal
          users={users}
          onClose={() => {
            pendingAction.current = null;
            setLoginOpen(false);
          }}
          onSuccess={(email) => {
            const action = pendingAction.current;
            pendingAction.current = null;
            setSessionEmail(email);
            setLoginOpen(false);
            action?.();
          }}
          onSignup={() => {
            setSignupOrigin(screen);
            setLoginOpen(false);
            setScreen("회원가입");
          }}
        />
      )}
      <SiteFooter onPolicyNavigate={openInformation} />
    </div>
  );
}
