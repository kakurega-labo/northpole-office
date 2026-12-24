// サイトの基本設定 / Site settings
export default {
  // 公開後のURL(独自ドメインなど)。空ならCloudflare Pagesのアドレスを自動で使う。
  // Final address, e.g. "https://santa.example.com". Leave "" to use the *.pages.dev address automatically.
  url: "https://northpole-office.pages.dev",
  // サイトポリシーに載せる運営者名と連絡先。空なら表示しない。
  // Operator name and contact shown on the policy page. Hidden while empty.
  operator: { ja: "", en: "" },
  contact: "",
  // 手紙を受け取るメールアドレス(Museの @muse.ai か、Museにつないだ専用のGmail)。空にすると、手紙の返信はサイトだけに届き、メールの案内はどこにも出ない。
  // Address that receives the letters. Leave "" to switch email off and keep replies on the site only.
  museMail: "northpole-santaspost@muse.ai",
};
