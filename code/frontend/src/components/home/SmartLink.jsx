import { Link } from "react-router";

// Lien interne (react-router) ou externe (<a>) selon l'URL.
export default function SmartLink({ to, children, ...props }) {
  if (/^https?:\/\//i.test(to)) {
    return (
      <a href={to} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to} {...props}>
      {children}
    </Link>
  );
}
