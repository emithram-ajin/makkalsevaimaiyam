import React from "react";
import Breadcrumbs from "./Breadcrumbs";
import Formpage from "./form";

const Cookiepolicy = () => {
  return (
    <>
      <div className="py-3 md:pl-10 ml-5">
        <Breadcrumbs />
      </div>

      <div className="flex flex-col lg:flex-row lg:space-x-5 p-2 sm:p-4 justify-center font-poppins items-center">
        {/* Form Section */}
        <Formpage />

        {/* Text Content Section */}
        <div className="order-2 lg:order-1 p-2 sm:p-4 w-full lg:w-[850px] h-auto rounded text-black mb-8 lg:mb-[80px] font-poppins">
          <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-8 space-y-6 sm:space-y-8">
            {/* Heading */}
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-black font-medium">
              Cookie Policy | <span className="text-black">Makkal Sevai Maiyam</span>
            </h1>

            {/* Intro */}
            <p className="text-sm sm:text-base lg:text-lg text-black">
              At Makkal Sevai Maiyam, we use cookies to improve your browsing experience,
              analyze website traffic, and personalize content. By using our
              website, you consent to the use of cookies in accordance with this
              Cookie Policy.
            </p>

            {/* What are cookies */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-semibold mb-4">
                What are Cookies?
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-black">
                Cookies are small text files stored on your device when you visit
                a website. They help websites remember user preferences, improve
                functionality, and collect analytical data.
              </p>
            </div>

            {/* Types of cookies */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-semibold mb-4">
                Types of Cookies We Use
              </h2>
              <ul className="list-disc pl-4 sm:pl-6 space-y-3 text-sm sm:text-base lg:text-lg text-black">
                <li>
                  <span className="font-semibold">Essential Cookies:</span> Required
                  for the website to function properly.
                </li>
                <li>
                  <span className="font-semibold">Analytics Cookies:</span> Help us
                  understand how visitors interact with our website.
                </li>
                <li>
                  <span className="font-semibold">Functional Cookies:</span> Remember
                  your preferences and settings.
                </li>
                <li>
                  <span className="font-semibold">Marketing Cookies:</span> Used to
                  deliver relevant advertisements and campaigns.
                </li>
              </ul>
            </div>

            {/* Managing cookies */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-semibold mb-4">
                Managing Cookies
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-black">
                You can control or disable cookies through your browser settings.
                However, disabling certain cookies may affect website
                functionality and user experience.
              </p>
            </div>

            {/* Policy updates */}
            <div>
              <h2 className="text-xl sm:text-2xl lg:text-3xl text-black font-semibold mb-4">
                Updates to This Policy
              </h2>
              <p className="text-sm sm:text-base lg:text-lg text-black">
                Makkal Sevai Maiyam reserves the right to update this Cookie Policy at any
                time. Changes will be posted on this page with the updated
                effective date.
              </p>
            </div>

            {/* Contact */}
            <p className="text-sm sm:text-base lg:text-lg text-black">
              If you have any questions regarding our Cookie Policy, please
              contact us at{" "}
              <span className="font-semibold text-black">
                makkalsevaimaiyam.official@gmail.com
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Cookiepolicy;