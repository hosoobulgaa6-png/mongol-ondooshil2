"use client";

import { useEffect } from "react";
import { APP_HTML } from "./page.front.js";
import { runApp } from "./page.back.js";

export default function Page() {
  useEffect(() => {
    runApp();

    return () => {
      [
        "goNav",
        "openModule",
        "openDetail",
        "startQuizFromLesson",
        "startQuiz",
        "pickOpt",
        "checkQuiz",
      ].forEach((name) => {
        delete window[name];
      });
    };
  }, []);

  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: APP_HTML }} />
    </>
  );
}
