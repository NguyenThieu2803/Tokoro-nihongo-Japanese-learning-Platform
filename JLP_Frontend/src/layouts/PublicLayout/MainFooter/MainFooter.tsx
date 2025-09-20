import { Link } from "react-router-dom";
import logo from "../../../assets/Tokoro-Nihongo.png";
import { useTranslation } from "react-i18next";

const MainFooter = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-gradient-to-b bg-blue-900 text-white shadow-inner">
      <div className="container mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Logo & About */}
          <div className="col-span-2">
            <Link to="#" className="flex items-center space-x-3">
              <img
                className="avatar w-15 h-15 rounded-full object-cover"
                src={logo}
                alt="Logo"
              />
              <span className="text-white font-semibold text-lg">
                Tokoro Nihongo
              </span>
            </Link>
            <p className="mt-4 text-blue-200">
              {t("footer.about") ||
                "Learn Japanese with experienced teachers in a supportive environment."}
            </p>
            <div className="flex space-x-4 mt-6">
              {[
                { name: "Facebook", icon: "facebook", url: "#" },
                { name: "Instagram", icon: "instagram", url: "#" },
                { name: "Twitter", icon: "twitter", url: "#" },
                { name: "GitHub", icon: "github", url: "#" },
                { name: "YouTube", icon: "youtube", url: "#" },
              ].map((social) => (
                <Link
                  key={social.name}
                  to={social.url}
                  className="text-blue-300 hover:text-white text-2xl transition-colors"
                >
                  <i className={`fab fa-${social.icon}`}></i>
                </Link>
              ))}
            </div>
          </div>

          {/* Footer Links */}
          <div className="col-span-3 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                title: "Solutions",
                links: [
                  "Marketing",
                  "Analytics",
                  "Automation",
                  "Commerce",
                  "Insights",
                ],
              },
              {
                title: "Support",
                links: ["Submit Ticket", "Documentation", "Guides"],
              },
              {
                title: "Company",
                links: ["About", "Blog", "Jobs", "Press"],
              },
              {
                title: "Legal",
                links: ["Terms of Service", "Privacy Policy", "License"],
              },
            ].map((section) => (
              <div key={section.title}>
                <h2 className="text-white font-semibold">{section.title}</h2>
                <ul className="mt-4 space-y-2">
                  {section.links.map((link) => (
                    <li key={link}>
                      <Link
                        to="#"
                        className="text-blue-300 hover:text-white transition-colors"
                      >
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <hr className="my-8 border-blue-800" />

        {/* Bottom Section */}
        <div className="text-center text-sm text-blue-200">
          © {new Date().getFullYear()} Tokoro Nihongo. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default MainFooter;
