// サイトの基本設定 / Site settings
export default {
  // 公開後のURL(独自ドメインなど)。空ならCloudflare Pagesのアドレスを自動で使う。
  // Final address, e.g. "https://santa.example.com". Leave "" to use the *.pages.dev address automatically.
  url: "",
  // サイトポリシーに載せる運営者名と連絡先。空なら表示しない。
  // Operator name and contact shown on the policy page. Hidden while empty.
  operator: { ja: "", en: "" },
  contact: "",
  // Muse専用のメールアドレス(例: "santa-office@muse.ai")。入れると、返信の受け取り方法が「メールで受け取る」になる。空なら、返信はサイトだけに届く。
  // Your Muse's own address. Fill it in to offer replies by email; leave "" to keep replies on the site only.
  museMail: "northpole-santaspost@muse.ai",
};
