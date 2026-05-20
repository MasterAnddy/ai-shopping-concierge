import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { SearchForm } from "../components/search/search-form";

export default function HomePage() {
  return (
    <main className="page">
      <div className="workspace-grid">
        <section className="panel">
          <div className="panel-header">
            <h1 className="panel-title">商品を実質価格で比較</h1>
            <p className="panel-subtitle">
              日本通販のポイント、クーポン、送料を分解して比較します。
            </p>
          </div>
          <SearchForm />
        </section>

        <section className="results-stack">
          <div className="story-callout">
            標示価格だけでは最安値を判断できない市場向けに、今日支払額と実質価格を分けて計算します。
          </div>
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">MVP highlights</h2>
              <p className="panel-subtitle">
                Rakuten / Yahoo adapter、Amazon mock、Reward Normalizer、human-in-the-loop purchase.
              </p>
            </div>
            <div className="search-form">
              <div className="summary-row">
                <span className="pill">
                  <Sparkles size={14} aria-hidden="true" />
                  AI intent parsing
                </span>
                <span className="pill">実質価格エンジン</span>
                <span className="pill">API adapter abstraction</span>
              </div>
              <div className="summary-row">
                <span className="pill">
                  <ShieldCheck size={14} aria-hidden="true" />
                  自動決済なし
                </span>
                <span className="pill">CAPTCHA 回避なし</span>
                <span className="pill">公式 API 優先</span>
              </div>
              <Link className="secondary-button" href="/demo/story">
                Demo Story を見る
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
