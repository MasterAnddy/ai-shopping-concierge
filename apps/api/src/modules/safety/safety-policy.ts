export const FORBIDDEN_AUTOMATION_ACTIONS = [
  "login",
  "submit_password",
  "save_credit_card",
  "submit_payment",
  "place_order",
  "bypass_captcha",
  "bypass_anti_bot",
  "scrape_disallowed_pages"
] as const;

export type ForbiddenAutomationAction = (typeof FORBIDDEN_AUTOMATION_ACTIONS)[number];

export function assertAllowedShoppingAction(action: string): void {
  if (FORBIDDEN_AUTOMATION_ACTIONS.includes(action as ForbiddenAutomationAction)) {
    throw new Error(`Forbidden shopping automation action: ${action}`);
  }
}

export function getSafetyBoundaryCopy(): string[] {
  return [
    "購入は必ずユーザーが公式サイトで確認します。",
    "ログイン、パスワード入力、支払い、注文確定は自動化しません。",
    "CAPTCHA、反爬、ログイン制限、サイト利用規約を回避しません。",
    "クレジットカード、CVV、通販サイトのパスワードは保存しません。"
  ];
}
