import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cookie, 
  Instagram, 
  Phone, 
  Clock, 
  MapPin, 
  MessageCircle, 
  Plus, 
  Minus, 
  ShoppingCart, 
  Copy, 
  Check, 
  ChevronDown, 
  ChevronUp, 
  Heart, 
  Sparkles, 
  Star, 
  Info,
  Calendar,
  X
} from "lucide-react";

// Cookie items data
interface CookieItem {
  id: string;
  name: string;
  englishName: string;
  price: number;
  description: string;
  image: string;
  badge?: string;
  tags: string[];
  ingredients: string;
}

const COOKIE_DATA: CookieItem[] = [
  {
    id: "chocochip",
    name: "클래식 초코칩 쿠키",
    englishName: "Classic Chocolate Chip",
    price: 3800,
    description: "겉은 바삭하고 속은 촉촉 쫀득한 아메리칸 스타일의 정석. 최고급 벨기에산 다크 초콜릿 칩과 고소한 호두가 아낌없이 듬뿍 박혀있어 씹을 때마다 깊고 진한 풍미가 가득합니다.",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=600&h=600",
    badge: "시그니처",
    tags: ["겉바속촉", "벨기에 초콜릿", "호두 함유"],
    ingredients: "유기농 밀가루(미국산), 벨기에산 다크초콜릿, 천연버터(뉴질랜드산), 호두"
  },
  {
    id: "matcha",
    name: "제주 말차 화이트 쿠키",
    englishName: "Jeju Matcha White",
    price: 4200,
    description: "청정 제주의 유기농 햇말차 가루만을 사용하여 입안 가득 쌉싸름하고 깊은 말차의 향이 퍼집니다. 여기에 부드럽고 달콤한 깔리바우트 화이트 초콜릿 칩과 고소한 마카다미아가 완벽한 조화를 이룹니다.",
    image: "https://images.unsplash.com/photo-1530631673369-bc20fdb3228d?auto=format&fit=crop&q=80&w=600&h=600",
    badge: "인기 폭발",
    tags: ["제주 유기농 말차", "화이트 초코칩", "마카다미아"],
    ingredients: "유기농 밀가루(미국산), 제주 유기농 말차가루, 프랑스산 화이트초콜릿, 마카다미아"
  },
  {
    id: "salted_caramel",
    name: "솔티드 카라멜 쿠키",
    englishName: "Salted Caramel Pecan",
    price: 4000,
    description: "달콤공방 매장에서 장시간 정성껏 끓여 만든 수제 토피 카라멜 소스의 진한 풍미에, 프랑스산 게랑드 천연 꽃소금을 살짝 얹었습니다. 극대화된 단짠 케미와 바삭한 피칸의 식감이 일품입니다.",
    image: "https://images.unsplash.com/photo-1558961309-dbdf71799f5a?auto=format&fit=crop&q=80&w=600&h=600",
    badge: "단짠 매력",
    tags: ["수제 카라멜", "프랑스 게랑드 소금", "고소한 피칸"],
    ingredients: "유기농 밀가루(미국산), 프랑스 게랑드 천연소금, 수제 카라멜 소스, 피칸"
  }
];

export default function App() {
  // Order state
  const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({
    chocochip: 0,
    matcha: 0,
    salted_caramel: 0,
  });

  // UI States
  const [activeTab, setActiveTab] = useState<string>("all");
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [faqOpen, setFaqOpen] = useState<Record<number, boolean>>({});
  const [likedCookies, setLikedCookies] = useState<Record<string, boolean>>({});

  // Calculations
  const totalItemsCount = (Object.values(orderQuantities) as number[]).reduce((a, b) => a + b, 0);
  const totalPrice = COOKIE_DATA.reduce((sum, cookie) => {
    return sum + (orderQuantities[cookie.id] || 0) * cookie.price;
  }, 0);

  // Delivery / Packaging fee
  const packagingFee = totalItemsCount > 0 && totalItemsCount < 4 ? 1000 : 0; // Under 4 items, box packaging is 1,000 KRW (4+ items gets free gift box packing)
  const deliveryFee = totalPrice >= 30000 || totalPrice === 0 ? 0 : 3500; // Free delivery over 30,000 KRW
  const finalEstimatedPrice = totalPrice + packagingFee + deliveryFee;

  const handleIncrement = (id: string) => {
    setOrderQuantities(prev => ({ ...prev, [id]: Math.min(prev[id] + 1, 30) }));
  };

  const handleDecrement = (id: string) => {
    setOrderQuantities(prev => ({ ...prev, [id]: Math.max(prev[id] - 1, 0) }));
  };

  const handleReset = () => {
    setOrderQuantities({ chocochip: 0, matcha: 0, salted_caramel: 0 });
  };

  const toggleLike = (id: string) => {
    setLikedCookies(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleFaq = (index: number) => {
    setFaqOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  // Generate copyable text for Kakaotalk order
  const getOrderSummaryText = () => {
    let text = `[달콤공방 수제 쿠키 주문서]\n`;
    text += `--------------------------\n`;
    COOKIE_DATA.forEach(cookie => {
      const qty = orderQuantities[cookie.id];
      if (qty > 0) {
        text += `- ${cookie.name}: ${qty}개 (${(cookie.price * qty).toLocaleString()}원)\n`;
      }
    });
    text += `--------------------------\n`;
    text += `쿠키 합계: ${totalPrice.toLocaleString()}원\n`;
    if (packagingFee > 0) text += `포장비: ${packagingFee.toLocaleString()}원\n`;
    text += `배송비: ${deliveryFee > 0 ? `${deliveryFee.toLocaleString()}원` : "무료 배송"}\n`;
    text += `총 예상 금액: ${finalEstimatedPrice.toLocaleString()}원\n\n`;
    text += `* 성함: \n`;
    text += `* 연락처: \n`;
    text += `* 배송 주소(택배 주문 시): \n`;
    text += `* 요청 사항(수령 시간 등): \n`;
    text += `--------------------------\n`;
    text += `위 주문서 양식을 카카오톡 채널 '달콤공방'에 보내주시면 확인 후 바로 안내드리겠습니다!`;
    return text;
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(getOrderSummaryText());
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleKakaotalkRedirect = () => {
    // KakaoTalk virtual link for the cookie shop (pf.kakao.com)
    window.open("https://pf.kakao.com/_dalkom_gongbang_virtual", "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#4A3423] selection:bg-[#EEDBC5] selection:text-[#5C3E21] font-sans">
      
      {/* 1. Header / Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#FAF6F0]/90 border-b border-[#EEDBC5] transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <a href="#" className="flex items-center space-x-2.5 group">
            <div className="p-2 bg-[#8C6239] rounded-xl text-white group-hover:scale-110 transition-transform duration-300 shadow-md">
              <Cookie className="h-6 w-6 animate-pulse" />
            </div>
            <span className="font-serif font-bold text-2xl tracking-wider text-[#4A3423] transition-colors duration-300 group-hover:text-[#8C6239]">
              달콤공방
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium">
            <a href="#about" className="hover:text-[#8C6239] transition-colors duration-200">공방 소개</a>
            <a href="#products" className="hover:text-[#8C6239] transition-colors duration-200">대표 메뉴</a>
            <a href="#order-estimator" className="relative hover:text-[#8C6239] transition-colors duration-200 flex items-center gap-1.5">
              <span>주문 계산서</span>
              {totalItemsCount > 0 && (
                <span className="absolute -top-2.5 -right-3.5 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-bounce">
                  {totalItemsCount}
                </span>
              )}
            </a>
            <a href="#reviews" className="hover:text-[#8C6239] transition-colors duration-200">고객 리뷰</a>
            <a href="#faq" className="hover:text-[#8C6239] transition-colors duration-200">자주 묻는 질문</a>
          </nav>

          {/* CTA Header Button */}
          <div className="flex items-center space-x-4">
            <a 
              href="#order-estimator"
              className="flex items-center gap-2 px-4 py-2 bg-[#8C6239] hover:bg-[#6F4E2B] text-white rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 hover:shadow-lg transform active:scale-95"
              id="header_cta_button"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>주문하러 가기</span>
            </a>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 border-b border-[#EEDBC5]">
        {/* Background elements */}
        <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#8C6239]/5 rounded-full filter blur-3xl -z-10 transform -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-[#EEDBC5]/20 rounded-full filter blur-3xl -z-10"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Copy */}
            <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EEDBC5]/40 rounded-full text-[#6F4E2B] text-xs font-semibold tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                <span>100% 프랑스 고메 버터 & 벨기에 초콜릿 사용</span>
              </div>
              
              <div className="space-y-4">
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#4A3423] leading-[1.2] sm:leading-[1.15]">
                  매일 아침 구워내는<br />
                  <span className="text-[#8C6239] relative inline-block">
                    쫀득하고 달콤한
                    <span className="absolute left-0 bottom-1.5 w-full h-2.5 bg-[#EEDBC5] -z-10 rounded"></span>
                  </span> 수제 쿠키
                </h1>
                <p className="text-base sm:text-lg text-[#6F5B4B] max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
                  당일 생산, 당일 판매를 원칙으로 정직하게 굽는 달콤공방입니다.<br />
                  화학 보존제나 방부제 없이 깨끗하고 최상의 프리미엄 재료로 만든<br />
                  우리 가족을 위한 건강하고 고급스러운 디저트를 만나보세요.
                </p>
              </div>

              {/* USP Point Badges */}
              <div className="grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 pt-2">
                <div className="bg-[#FFFDFB] p-3 rounded-2xl border border-[#EEDBC5] text-center shadow-sm">
                  <span className="block text-xl font-bold text-[#8C6239] mb-1">100%</span>
                  <span className="text-xs text-[#6F5B4B] font-medium">수제 공정</span>
                </div>
                <div className="bg-[#FFFDFB] p-3 rounded-2xl border border-[#EEDBC5] text-center shadow-sm">
                  <span className="block text-xl font-bold text-[#8C6239] mb-1">당일</span>
                  <span className="text-xs text-[#6F5B4B] font-medium">생산/판매</span>
                </div>
                <div className="bg-[#FFFDFB] p-3 rounded-2xl border border-[#EEDBC5] text-center shadow-sm">
                  <span className="block text-xl font-bold text-[#8C6239] mb-1">무첨가</span>
                  <span className="text-xs text-[#6F5B4B] font-medium">방부제/보존제</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a 
                  href="#products"
                  className="w-full sm:w-auto px-8 py-4 bg-[#8C6239] hover:bg-[#6F4E2B] text-white font-bold rounded-2xl shadow-md transition-all duration-300 hover:shadow-xl transform active:scale-95 text-center"
                >
                  쿠키 메뉴 보기
                </a>
                <a 
                  href="#order-estimator"
                  className="w-full sm:w-auto px-8 py-4 bg-[#FFFDFB] hover:bg-[#FAF6F0] text-[#8C6239] border-2 border-[#8C6239] font-bold rounded-2xl shadow-sm transition-all duration-300 hover:border-[#6F4E2B] hover:text-[#6F4E2B] text-center"
                >
                  수량별 가격 계산하기
                </a>
              </div>
            </div>

            {/* Right Column: Hero Image Collage */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-[420px] aspect-square rounded-[3rem] overflow-hidden shadow-2xl border-4 border-[#FFFDFB] group">
                <img 
                  src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600&h=600" 
                  alt="달콤공방 수제 쿠키 굽는 아늑한 작업 공간" 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4A3423]/70 via-transparent to-transparent"></div>
                <div className="absolute bottom-6 left-6 right-6 text-white text-left">
                  <div className="flex items-center gap-1.5 text-xs text-[#EEDBC5] font-semibold mb-1">
                    <Heart className="h-3.5 w-3.5 fill-[#EEDBC5]" />
                    <span>달콤함에 진심을 담다</span>
                  </div>
                  <h3 className="font-serif font-bold text-xl sm:text-2xl">달콤공방 베이크 하우스</h3>
                  <p className="text-xs text-stone-200 mt-1 font-light">매일 오전 11시, 향긋한 오븐 냄새와 함께 문을 엽니다.</p>
                </div>
              </div>
              
              {/* Overlapping Decorative Badge */}
              <div className="absolute -top-4 -right-4 bg-[#FFFDFB] p-3 rounded-2xl shadow-xl border border-[#EEDBC5]/50 flex items-center gap-3 animate-bounce">
                <div className="p-2 bg-[#FAF6F0] rounded-lg">
                  <Cookie className="h-6 w-6 text-[#8C6239]" />
                </div>
                <div className="text-left">
                  <span className="block text-[10px] text-gray-400 font-medium leading-none">오늘 구운 수량</span>
                  <span className="text-sm font-bold text-[#8C6239]">소진 시 조기 마감</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Why Us Section */}
      <section id="about" className="py-20 bg-[#FFFDFB] border-b border-[#EEDBC5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-[#8C6239] font-bold text-sm tracking-widest uppercase">DALKOM GONGBANG VALUES</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A3423]">
              달콤공방 쿠키가 유독 특별하고 맛있는 이유
            </h2>
            <div className="w-12 h-1 bg-[#8C6239] mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Feature 1 */}
            <div className="p-8 bg-[#FAF6F0] rounded-[2rem] border border-[#EEDBC5]/40 transition-all duration-300 hover:shadow-lg group text-center space-y-4">
              <div className="w-16 h-16 bg-[#FFFDFB] text-[#8C6239] rounded-2xl mx-auto flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="h-8 w-8" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#4A3423]">엄선된 프리미엄 원재료</h3>
              <p className="text-sm text-[#6F5B4B] leading-relaxed font-light">
                가공 버터나 값싼 식물성 유지가 아닌, 100% 천연 뉴질랜드산 앵커 버터와 프랑스산 엘르앤비르 버터만을 배합하여 차원이 다른 고소함과 묵직한 바디감을 자랑합니다.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 bg-[#FAF6F0] rounded-[2rem] border border-[#EEDBC5]/40 transition-all duration-300 hover:shadow-lg group text-center space-y-4">
              <div className="w-16 h-16 bg-[#FFFDFB] text-[#8C6239] rounded-2xl mx-auto flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                <Clock className="h-8 w-8" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#4A3423]">정성을 담은 당일 구움</h3>
              <p className="text-sm text-[#6F5B4B] leading-relaxed font-light">
                전날 미리 공장에서 대량 생산하여 얼려두는 쿠키가 아닙니다. 매일 새벽 6시, 공방장이 직접 반죽을 정밀 계량하고 24시간 저온 숙성 후 최상의 온도에서 바로 갓 구워냅니다.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 bg-[#FAF6F0] rounded-[2rem] border border-[#EEDBC5]/40 transition-all duration-300 hover:shadow-lg group text-center space-y-4">
              <div className="w-16 h-16 bg-[#FFFDFB] text-[#8C6239] rounded-2xl mx-auto flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                <Heart className="h-8 w-8" />
              </div>
              <h3 className="font-serif font-bold text-xl text-[#4A3423]">안심 먹거리 지향</h3>
              <p className="text-sm text-[#6F5B4B] leading-relaxed font-light">
                나와 우리 아이가 안심하고 먹을 수 있도록 화학 보존제, 유화제, 인공 보존 향료를 일절 사용하지 않습니다. 100% 정직하게 선별한 건강한 유기농 밀가루만을 기초로 사용합니다.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Representative Products Section */}
      <section id="products" className="py-20 border-b border-[#EEDBC5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div className="space-y-2 mb-6 md:mb-0 text-center md:text-left">
              <span className="text-[#8C6239] font-bold text-xs tracking-widest uppercase">SIGNATURE COOKIES</span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A3423]">달콤공방 시그니처 3대장</h2>
              <p className="text-sm text-[#6F5B4B] font-light">한 번 먹으면 잊을 수 없는 겉바속촉 마성의 레시피를 만나보세요.</p>
            </div>

            {/* Filter Tabs (UX enhancement) */}
            <div className="flex justify-center bg-[#FFFDFB] p-1.5 rounded-full border border-[#EEDBC5] shadow-inner">
              <button 
                onClick={() => setActiveTab("all")}
                className={`px-5 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${activeTab === "all" ? "bg-[#8C6239] text-white shadow-md" : "text-[#6F5B4B] hover:text-[#8C6239]"}`}
              >
                전체보기
              </button>
              <button 
                onClick={() => setActiveTab("sweet")}
                className={`px-5 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${activeTab === "sweet" ? "bg-[#8C6239] text-white shadow-md" : "text-[#6F5B4B] hover:text-[#8C6239]"}`}
              >
                달콤함 가득
              </button>
              <button 
                onClick={() => setActiveTab("special")}
                className={`px-5 py-2 rounded-full text-xs font-semibold transition-all duration-300 ${activeTab === "special" ? "bg-[#8C6239] text-white shadow-md" : "text-[#6F5B4B] hover:text-[#8C6239]"}`}
              >
                트렌디/고소함
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {COOKIE_DATA
              .filter(cookie => {
                if (activeTab === "all") return true;
                if (activeTab === "sweet") return cookie.id === "chocochip" || cookie.id === "salted_caramel";
                if (activeTab === "special") return cookie.id === "matcha" || cookie.id === "salted_caramel";
                return true;
              })
              .map((cookie) => {
                const qty = orderQuantities[cookie.id] || 0;
                const isLiked = likedCookies[cookie.id] || false;

                return (
                  <motion.div 
                    key={cookie.id}
                    layout
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -30 }}
                    transition={{ duration: 0.4 }}
                    className="bg-[#FFFDFB] rounded-[2.5rem] overflow-hidden border border-[#EEDBC5]/50 shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group h-full"
                    id={`cookie-card-${cookie.id}`}
                  >
                    
                    {/* Top half: Image with hover zoom & overlays */}
                    <div className="relative aspect-square overflow-hidden bg-stone-100">
                      <img 
                        src={cookie.image} 
                        alt={cookie.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Heart Button */}
                      <button 
                        onClick={() => toggleLike(cookie.id)}
                        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/80 hover:bg-white backdrop-blur-sm text-red-500 shadow-md transition-all duration-300 transform active:scale-90"
                      >
                        <Heart className={`h-4.5 w-4.5 ${isLiked ? "fill-red-500 animate-bounce" : ""}`} />
                      </button>

                      {/* Custom Badge */}
                      {cookie.badge && (
                        <div className="absolute top-4 left-4 px-3 py-1 bg-[#8C6239] text-white text-[10px] font-bold tracking-widest uppercase rounded-full shadow-md">
                          {cookie.badge}
                        </div>
                      )}

                      {/* Overlaid Tags inside image */}
                      <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
                        {cookie.tags.map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-[#4A3423]/70 backdrop-blur-sm text-[10px] font-medium text-white rounded-md">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom half: Info and actions */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                      
                      <div className="space-y-3 text-left">
                        <div className="flex items-baseline justify-between">
                          <h3 className="font-serif font-bold text-xl text-[#4A3423] tracking-tight">{cookie.name}</h3>
                          <span className="text-xs text-gray-400 font-mono italic">{cookie.englishName}</span>
                        </div>
                        <p className="text-sm text-[#6F5B4B] leading-relaxed font-light line-clamp-3">
                          {cookie.description}
                        </p>
                        
                        {/* Ingredients Expandable Tooltip (UX Details) */}
                        <div className="bg-[#FAF6F0] p-2.5 rounded-xl border border-[#EEDBC5]/30 flex items-start gap-1.5 text-[11px] text-[#8C6239]">
                          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          <span className="font-light">
                            <strong className="font-medium">원재료명:</strong> {cookie.ingredients}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4 pt-2 border-t border-[#FAF6F0]">
                        
                        {/* Price & Quantity Adjuster */}
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs text-gray-400 block font-light leading-none">개당 가격</span>
                            <span className="text-lg font-bold text-[#8C6239]">{cookie.price.toLocaleString()}원</span>
                          </div>

                          {/* - Qty + controller */}
                          <div className="flex items-center bg-[#FAF6F0] border border-[#EEDBC5] rounded-xl p-1.5 shadow-sm">
                            <button 
                              onClick={() => handleDecrement(cookie.id)}
                              className="p-1 rounded-lg hover:bg-[#EEDBC5]/30 text-[#4A3423] transition-colors"
                              title="수량 감소"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-8 text-center text-sm font-bold font-mono text-[#4A3423]">
                              {qty}
                            </span>
                            <button 
                              onClick={() => handleIncrement(cookie.id)}
                              className="p-1 rounded-lg hover:bg-[#EEDBC5]/30 text-[#4A3423] transition-colors"
                              title="수량 증가"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {/* Individual calculation */}
                        {qty > 0 ? (
                          <div className="bg-[#EEDBC5]/20 px-3 py-1.5 rounded-lg text-right text-xs font-semibold text-[#8C6239] font-mono animate-fade-in">
                            선택 수량 합계: {(cookie.price * qty).toLocaleString()}원
                          </div>
                        ) : (
                          <div className="h-7"></div> // Empty space keeper
                        )}

                      </div>

                    </div>
                  </motion.div>
                );
              })}
          </div>

        </div>
      </section>

      {/* 5. Live Interactive Order Estimator */}
      <section id="order-estimator" className="py-20 bg-[#FAF6F0] relative overflow-hidden">
        {/* Background Decorative Pattern */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#EEDBC5]/20 rounded-full filter blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#8C6239]/5 rounded-full filter blur-3xl -z-10"></div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="bg-[#FFFDFB] rounded-[3rem] border border-[#EEDBC5] shadow-xl p-6 sm:p-10 md:p-12 space-y-8">
            
            {/* Header of Estimator */}
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-[#8C6239]/10 text-[#8C6239] rounded-2xl mx-auto flex items-center justify-center mb-2">
                <ShoppingCart className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#4A3423]">간편 주문 계산서</h2>
              <p className="text-xs sm:text-sm text-[#6F5B4B] font-light max-w-lg mx-auto">
                원하시는 수량을 선택하시면 포장 및 택배비를 실시간으로 계산해 드립니다. <br />
                쿠키 선물을 간편하게 설계해 보세요.
              </p>
            </div>

            {/* List of ordered items inside estimator */}
            <div className="space-y-4 pt-4 border-t border-[#FAF6F0]">
              {COOKIE_DATA.map((cookie) => {
                const qty = orderQuantities[cookie.id] || 0;
                return (
                  <div 
                    key={cookie.id} 
                    className={`flex items-center justify-between p-4 rounded-2xl transition-all duration-300 ${qty > 0 ? "bg-[#EEDBC5]/10 border border-[#EEDBC5]/60" : "bg-stone-50/50 border border-transparent"}`}
                  >
                    <div className="flex items-center gap-4">
                      <img 
                        src={cookie.image} 
                        alt={cookie.name} 
                        className="w-12 h-12 object-cover rounded-xl border border-stone-200"
                        referrerPolicy="no-referrer"
                      />
                      <div className="text-left">
                        <span className="block font-medium text-sm text-[#4A3423]">{cookie.name}</span>
                        <span className="text-xs text-gray-400 font-mono">{(cookie.price).toLocaleString()}원</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Plus Minus Controls */}
                      <div className="flex items-center bg-white border border-[#EEDBC5]/70 rounded-lg p-1 shadow-sm">
                        <button 
                          onClick={() => handleDecrement(cookie.id)}
                          className="p-1 rounded hover:bg-stone-100 text-[#4A3423]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-xs font-bold font-mono text-[#4A3423]">{qty}</span>
                        <button 
                          onClick={() => handleIncrement(cookie.id)}
                          className="p-1 rounded hover:bg-stone-100 text-[#4A3423]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Calculated total */}
                      <span className="w-20 text-right font-mono font-bold text-sm text-[#4A3423]">
                        {(cookie.price * qty).toLocaleString()}원
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary calculations card */}
            <div className="bg-[#FAF6F0] p-6 rounded-[2rem] border border-[#EEDBC5] space-y-3.5">
              <div className="flex justify-between text-sm text-[#6F5B4B]">
                <span>쿠키 총 금액 ({totalItemsCount}개)</span>
                <span className="font-mono">{totalPrice.toLocaleString()}원</span>
              </div>
              
              <div className="flex justify-between text-sm text-[#6F5B4B] items-center">
                <span className="flex items-center gap-1">
                  선물용 박스 포장비 
                  <span className="group relative" title="4개 이상 주문시 무료 박스 패키징 서비스 제공">
                    <Info className="h-3.5 w-3.5 text-[#8C6239] cursor-help" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-48 p-2 bg-stone-900 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none leading-normal">
                      🎁 4개 이상 주문 시 무료 선물용 리본 크라프트 박스에 포장해 드립니다! (미만 시 기본 포장 1,000원 추가)
                    </span>
                  </span>
                </span>
                <span className="font-mono">
                  {totalItemsCount === 0 ? "0원" : packagingFee === 0 ? "무료 (4개 이상)" : `+${packagingFee.toLocaleString()}원`}
                </span>
              </div>

              <div className="flex justify-between text-sm text-[#6F5B4B]">
                <span className="flex items-center gap-1">
                  택배 배송비
                  <span className="group relative" title="3만원 이상 구매시 무료 택배">
                    <Info className="h-3.5 w-3.5 text-[#8C6239] cursor-help" />
                    <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-44 p-2 bg-stone-900 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none leading-normal">
                      🚚 30,000원 이상 주문 시 전국 무료 배송! (미만 시 배송비 3,500원)
                    </span>
                  </span>
                </span>
                <span className="font-mono">
                  {totalPrice === 0 ? "0원" : deliveryFee === 0 ? "무료 배송" : `+${deliveryFee.toLocaleString()}원`}
                </span>
              </div>

              {totalPrice < 30000 && totalPrice > 0 && (
                <div className="text-right text-[11px] text-[#8C6239] font-medium leading-none">
                  💡 {(30000 - totalPrice).toLocaleString()}원 더 담으시면 <strong className="font-semibold underline">무료 배송</strong> 혜택 적용!
                </div>
              )}

              <div className="pt-4 border-t border-[#EEDBC5] flex justify-between items-baseline">
                <span className="font-serif font-bold text-base sm:text-lg text-[#4A3423]">최종 예상 합계</span>
                <span className="font-mono text-xl sm:text-2xl font-bold text-[#8C6239]">
                  {finalEstimatedPrice.toLocaleString()}원
                </span>
              </div>
            </div>

            {/* CTA action group */}
            <div className="space-y-4">
              {totalItemsCount > 0 ? (
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Reset */}
                  <button 
                    onClick={handleReset}
                    className="px-6 py-4 bg-stone-100 hover:bg-stone-200 text-[#6F5B4B] rounded-2xl text-sm font-semibold transition-colors duration-200 active:scale-95 shrink-0"
                  >
                    초기화
                  </button>
                  
                  {/* Open Order details modal */}
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="flex-1 flex items-center justify-center gap-2.5 px-8 py-4 bg-[#8C6239] hover:bg-[#6F4E2B] text-white font-bold rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 transform active:scale-95"
                  >
                    <MessageCircle className="h-5 w-5 fill-white" />
                    <span>카카오톡 채널로 주문 상담하기</span>
                  </button>
                </div>
              ) : (
                <div className="p-4 bg-stone-50 border border-dashed border-stone-300 rounded-2xl text-center text-sm text-[#6F5B4B] font-light">
                  쿠키 개수를 선택하시면 아래 주문서 작성 폼과 계산이 활성화됩니다.
                </div>
              )}
              
              <p className="text-[11px] text-gray-400 text-center leading-normal">
                * 주문 전송 버튼을 누르면 카카오톡 채널 상담 창으로 연결되며, 주문 내용을 전송하여 더욱 빠르게 예약 상담을 진행하실 수 있습니다.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. Customer Reviews Section */}
      <section id="reviews" className="py-20 bg-[#FFFDFB] border-b border-[#EEDBC5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="max-w-2xl mx-auto space-y-3 mb-16">
            <span className="text-[#8C6239] font-bold text-sm tracking-widest uppercase">CUSTOMER SATISFACTION</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#4A3423]">
              달콤공방을 사랑해 주시는 고객님들의 리얼 후기
            </h2>
            <p className="text-sm text-[#6F5B4B] font-light">매달 최고의 정성을 더해 구워내는 저희만의 자부심입니다.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            
            {/* Review 1 */}
            <div className="bg-[#FAF6F0] p-8 rounded-[2.5rem] border border-[#EEDBC5]/30 flex flex-col justify-between h-full space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex text-[#8C6239]">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-[#8C6239]" />)}
                </div>
                <p className="text-sm text-[#4A3423] font-light leading-relaxed">
                  "말차를 원래 별로 안 좋아하는데 달콤공방 말차 쿠키는 유기농이라 그런지 쌉싸름하면서 마카다미아가 아작아작 씹히는 식감이 너무 고소해서 깜짝 놀랐어요. 화이트 초코도 너무 싸구려 맛 안 나고 부드러워서 진짜 강추해요 ㅠㅠ 인생 쿠키를 찾았습니다!"
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEDBC5] rounded-full flex items-center justify-center font-bold text-xs text-[#8C6239]">
                  K
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[#4A3423]">김민지 님</span>
                  <span className="text-[10px] text-gray-400 font-mono">인스타그램 구매 후기</span>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div className="bg-[#FAF6F0] p-8 rounded-[2.5rem] border border-[#EEDBC5]/30 flex flex-col justify-between h-full space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex text-[#8C6239]">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-[#8C6239]" />)}
                </div>
                <p className="text-sm text-[#4A3423] font-light leading-relaxed">
                  "어린이집 답례품으로 쿠키박스 20개 예약 주문했었습니다. 패키지도 크라프트 박스에 예쁜 리본까지 정성스레 묶어주셔서 선물하기 너무 품격있어 보였어요. 아이들도, 선생님들도 너무 맛있다고 극찬해 주셨어요. 조만간 또 개인용으로 주문할게요!"
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEDBC5] rounded-full flex items-center justify-center font-bold text-xs text-[#8C6239]">
                  I
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[#4A3423]">이지현 님</span>
                  <span className="text-[10px] text-gray-400 font-mono">네이버 예약 스마트스토어</span>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div className="bg-[#FAF6F0] p-8 rounded-[2.5rem] border border-[#EEDBC5]/30 flex flex-col justify-between h-full space-y-6 hover:shadow-md transition-shadow">
              <div className="space-y-3">
                <div className="flex text-[#8C6239]">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4.5 w-4.5 fill-[#8C6239]" />)}
                </div>
                <p className="text-sm text-[#4A3423] font-light leading-relaxed">
                  "매장 오픈하는 날 맞춰서 무조건 사러 가는 단골입니다! 솔티드 카라멜 쿠키 진짜 한도 초과입니다. 게랑드 소금이 위에 소복하게 살짝 얹혀있어 첫 입은 짜릿하게 짭조름하고 속은 정말 달콤하고 촉촉해요. 커피랑 먹으면 주말 최고의 힐링이에요."
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-[#EEDBC5] rounded-full flex items-center justify-center font-bold text-xs text-[#8C6239]">
                  P
                </div>
                <div>
                  <span className="block text-sm font-semibold text-[#4A3423]">박우진 님</span>
                  <span className="text-[10px] text-gray-400 font-mono">지역 커뮤니티 추천글</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 7. FAQ Section */}
      <section id="faq" className="py-20 border-b border-[#EEDBC5]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          
          <div className="text-center space-y-3 mb-16">
            <span className="text-[#8C6239] font-bold text-sm tracking-widest uppercase">FAQ</span>
            <h2 className="font-serif text-3xl font-bold text-[#4A3423]">자주 묻는 질문</h2>
            <p className="text-sm text-[#6F5B4B] font-light">달콤공방 쿠키를 더욱 맛있게 드시는 방법과 주문 팁</p>
          </div>

          <div className="space-y-4">
            {[
              {
                q: "쿠키의 권장 보관 방법과 유통 기한은 어떻게 되나요?",
                a: "달콤공방의 모든 쿠키는 방부제 및 화학 보존제가 첨가되지 않아 가급적 구매 후 빠르게 드시는 것을 추천합니다.\n• 상온 보관: 밀봉 상태로 서늘한 실온에서 최대 3일\n• 냉동 보관: 지퍼백에 밀봉하여 최대 2주 보관 가능\n* 냉동 보관 후 실온에 15~20분 자연 해동하시거나, 전자레인지에 10~15초 살짝 돌려주시면 초콜릿이 기분 좋게 녹는 환상적인 쫀득함을 느끼실 수 있습니다."
              },
              {
                q: "대량 주문이나 답례품, 단체 포장 주문도 가능한가요?",
                a: "네, 결혼식 답례품, 돌잔치, 어린이집 생일파티, 기업 행사용 대량 주문이 매우 활성화되어 있습니다.\n맞춤 스티커나 포장 구성을 지원해 드립니다. 정성 가득한 패키지를 위해 최소 수령일 기준 3~5일 전 카카오톡 채널로 상담을 통해 원활히 접수 가능합니다."
              },
              {
                q: "전국 택배 배송이 가능한가요?",
                a: "네, 우체국 택배를 활용하여 전국의 모든 고객님께 안전하게 발송해 드립니다.\n주문 완료 후 수제 제작에 들어가며, 오븐에서 완전히 식힌 후 개별 완충 처리를 하여 배송 중 깨지지 않도록 정성을 다해 박스 포장해 보내드립니다."
              },
              {
                q: "카카오톡으로 주문하려면 어떻게 해야 하나요?",
                a: "원하는 쿠키와 수량을 골라 '주문하기' 혹은 '주문 계산서'에서 품목을 계산하신 뒤, '카카오톡 채널 주문 상담' 버튼을 누르시면 주문서 서식이 자동으로 완성됩니다. 이를 복사하여 당사 카카오톡 대화방에 붙여넣어 문의해주시면 간편하고 신속하게 예약을 대리 접수해 드립니다."
              }
            ].map((faq, i) => {
              const isOpen = faqOpen[i] || false;
              return (
                <div 
                  key={i} 
                  className="bg-[#FFFDFB] rounded-2xl border border-[#EEDBC5]/60 overflow-hidden shadow-sm transition-all"
                >
                  <button 
                    onClick={() => toggleFaq(i)}
                    className="w-full text-left p-6 flex justify-between items-center hover:bg-[#FAF6F0] transition-colors"
                  >
                    <span className="font-medium text-[#4A3423] text-sm sm:text-base pr-4">{faq.q}</span>
                    {isOpen ? <ChevronUp className="h-5 w-5 shrink-0 text-[#8C6239]" /> : <ChevronDown className="h-5 w-5 shrink-0 text-stone-400" />}
                  </button>
                  
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="border-t border-[#FAF6F0]"
                      >
                        <div className="p-6 text-sm text-[#6F5B4B] whitespace-pre-line leading-relaxed font-light bg-[#FFFDFB]">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 8. Bottom Shop Info Section */}
      <section className="py-20 bg-[#FFFDFB] border-b border-[#EEDBC5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            
            {/* Left: Contact Info */}
            <div className="space-y-8 text-left">
              <div className="space-y-3">
                <span className="text-[#8C6239] font-bold text-xs tracking-widest uppercase">STORE INFORMATION</span>
                <h2 className="font-serif text-3xl font-bold text-[#4A3423]">달콤공방을 직접 방문해 보세요</h2>
                <p className="text-sm text-[#6F5B4B] font-light">매일 오전 오븐에서 수제 쿠키 굽는 기분 좋은 향기가 피어납니다.</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[#FAF6F0] rounded-xl text-[#8C6239] shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-semibold text-sm text-[#4A3423]">운영 시간</span>
                    <span className="text-sm text-[#6F5B4B] font-light">월 ~ 금요일 11:00 ~ 19:00 (토, 일, 공휴일 휴무)</span>
                    <span className="block text-xs text-red-500/80 mt-1">* 준비된 쿠키 재료 조기 소진 시 일찍 영업을 마감할 수 있습니다.</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[#FAF6F0] rounded-xl text-[#8C6239] shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-semibold text-sm text-[#4A3423]">예약 및 유선 문의</span>
                    <span className="text-sm text-[#6F5B4B] font-mono font-light">010-1234-5678</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[#FAF6F0] rounded-xl text-[#8C6239] shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-semibold text-sm text-[#4A3423]">매장 주소</span>
                    <span className="text-sm text-[#6F5B4B] font-light">서울시 마포구 달콤로 24, 1층 달콤공방</span>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-[#FAF6F0] rounded-xl text-[#8C6239] shrink-0">
                    <Instagram className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block font-semibold text-sm text-[#4A3423]">인스타그램 공식 채널</span>
                    <a 
                      href="https://instagram.com/dalkom_gongbang_virtual" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-sm text-[#8C6239] hover:underline font-light"
                    >
                      @dalkom_gongbang_virtual
                    </a>
                  </div>
                </div>
              </div>

              {/* Kakaotalk Channel direct CTA */}
              <div className="p-6 bg-[#FAF6F0] rounded-[2rem] border border-[#EEDBC5]/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <span className="block font-bold text-[#4A3423] text-sm">카카오톡 채널 간편 추가</span>
                  <span className="text-xs text-stone-500 font-light">매달 출시되는 새로운 쿠키 소식과 할인 혜택을 알려드립니다.</span>
                </div>
                <button 
                  onClick={handleKakaotalkRedirect}
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-[#FEE500] hover:bg-[#FEE500]/90 text-[#3C1E1E] font-bold rounded-xl text-xs transition-colors shadow-sm transform active:scale-95"
                >
                  <MessageCircle className="h-4 w-4 fill-[#3C1E1E]" />
                  <span>채널 친구추가</span>
                </button>
              </div>

            </div>

            {/* Right: Cute visual banner */}
            <div className="relative">
              <div className="relative w-full aspect-4/3 rounded-[3rem] overflow-hidden shadow-xl border-4 border-[#FFFDFB]">
                <img 
                  src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=600&h=450" 
                  alt="달콤공방 수제 베이킹 과정" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#4A3423]/50 to-transparent"></div>
              </div>
              
              {/* Review badge absolute decoration */}
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-lg border border-[#EEDBC5] flex items-center gap-3">
                <div className="w-10 h-10 bg-[#FAF6F0] rounded-full flex items-center justify-center font-bold text-red-500">
                  ♥
                </div>
                <div className="text-left">
                  <span className="block text-xs font-bold text-[#4A3423]">단골 고객 만족도</span>
                  <span className="text-sm font-bold text-[#8C6239]">99.8% 달성</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-[#4A3423] text-[#FAF6F0]/80 py-12 border-t border-[#3B291A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 pb-8 border-b border-[#FAF6F0]/10">
            
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-[#8C6239] rounded-lg text-white">
                <Cookie className="h-5 w-5" />
              </div>
              <span className="font-serif font-bold text-xl tracking-wider text-white">
                달콤공방
              </span>
            </div>

            <p className="text-xs text-[#FAF6F0]/60 max-w-md text-center md:text-right font-light">
              달콤공방은 식품위생법을 준수하며 정식 영업 신고를 필한 엄선된 수제 제과 전문점입니다. 모든 쿠키에는 정성과 청결함을 함께 가득 담아 제공합니다.
            </p>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-8 text-[11px] text-[#FAF6F0]/40 font-light">
            <p>© 2026 달콤공방. All rights reserved. Designed with warm bakery aesthetic.</p>
            <div className="flex space-x-6">
              <a href="#" className="hover:text-white transition-colors">이용약관</a>
              <a href="#" className="hover:text-white transition-colors">개인정보처리방침</a>
              <a href="#" className="hover:text-white transition-colors">사업자 정보확인</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Interactive Quick Mini Cart (UX enhancement) */}
      <AnimatePresence>
        {totalItemsCount > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-40"
          >
            <a 
              href="#order-estimator"
              className="flex items-center gap-3 bg-[#8C6239] hover:bg-[#6F4E2B] text-white px-5 py-3.5 rounded-full shadow-2xl transition-all duration-300 transform active:scale-95 group border border-[#EEDBC5]/20"
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5 fill-white group-hover:rotate-12 transition-transform" />
                <span className="absolute -top-2.5 -right-2.5 bg-red-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-md">
                  {totalItemsCount}
                </span>
              </div>
              <div className="text-left leading-none">
                <span className="block text-[9px] text-[#FAF6F0]/60 font-medium uppercase tracking-wider">주문서 작성중</span>
                <span className="text-xs font-bold font-mono">{finalEstimatedPrice.toLocaleString()}원</span>
              </div>
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 10. Order Sheet Kakaotalk Modal (UX climax) */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-[#4A3423]/60 backdrop-blur-sm"
            ></motion.div>
            
            {/* Modal Box */}
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative bg-[#FFFDFB] rounded-[2.5rem] border border-[#EEDBC5] shadow-2xl p-6 sm:p-8 w-full max-w-lg z-10 text-left overflow-hidden"
            >
              {/* Modal Top */}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#FAF6F0] rounded-xl text-[#8C6239]">
                    <Cookie className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-lg sm:text-xl text-[#4A3423]">간편 주문서 안내</h3>
                    <p className="text-xs text-gray-400 font-light">카카오톡 채널 상담 전 확인해 주세요</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Informative Step */}
              <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#EEDBC5]/50 flex items-start gap-3 text-xs text-[#6F5B4B] mb-6 leading-relaxed font-light">
                <Calendar className="h-5 w-5 text-[#8C6239] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold text-[#4A3423] mb-1">💡 주문 접수 방법</span>
                  아래 작성된 <strong className="font-bold text-[#8C6239]">주문서를 복사</strong>한 다음, 카카오톡 채널로 이동하여 채팅창에 붙여넣고 전송해 주시면 공방장이 확인하는 즉시 결제 및 배송 절차를 도와드립니다.
                </div>
              </div>

              {/* Interactive order sheet preview */}
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60 font-mono text-xs text-[#4A3423] max-h-56 overflow-y-auto whitespace-pre-wrap leading-normal">
                {getOrderSummaryText()}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                
                {/* Copy Button */}
                <button 
                  onClick={handleCopyToClipboard}
                  className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 ${isCopied ? "bg-emerald-600 text-white" : "bg-[#FAF6F0] hover:bg-[#EEDBC5]/30 text-[#8C6239] border border-[#EEDBC5]"}`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-4 w-4 animate-ping" />
                      <span>복사 완료!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>주문서 텍스트 복사</span>
                    </>
                  )}
                </button>

                {/* Direct Kakaotalk Link Button */}
                <button 
                  onClick={handleKakaotalkRedirect}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 bg-[#8C6239] hover:bg-[#6F4E2B] text-white font-bold rounded-xl text-sm transition-all duration-300 transform active:scale-95 shadow-md hover:shadow-lg"
                >
                  <MessageCircle className="h-4 w-4 fill-white" />
                  <span>카카오톡 채널 연결</span>
                </button>

              </div>

              <div className="mt-4 text-center">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs text-gray-400 hover:text-stone-600 transition-colors underline underline-offset-4"
                >
                  돌아가기
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
