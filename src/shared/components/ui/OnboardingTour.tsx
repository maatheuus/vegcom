"use client";

import "@/assets/css/onboarding.css";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import { useEffect } from "react";

const TOUR_KEY = "vegcom_onboarding_done";

function isMobile() {
  return window.matchMedia("(max-width: 767px)").matches;
}

export default function OnboardingTour() {
  useEffect(() => {
    const hasSeenTour = localStorage.getItem(TOUR_KEY);

    if (hasSeenTour) return;

    const driverObj = driver({
      showProgress: true,
      animate: true,
      allowClose: true,
      overlayOpacity: 0.6,
      nextBtnText: "Próximo",
      prevBtnText: "Anterior",
      doneBtnText: "Começar!",
      progressText: "{{current}} de {{total}}",
      steps: isMobile() ? mobileSteps : desktopSteps,
      onDestroyStarted: () => {
        localStorage.setItem(TOUR_KEY, "true");
        driverObj.destroy();
      },
    });

    const timer = setTimeout(() => {
      driverObj.drive();
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  return null;
}

const mobileSteps = [
  {
    popover: {
      title: "Bem-vindo a VegCom 🌱",
      description:
        "A VegCom é uma comunidade para quem vive ou quer explorar o universo vegano e vegetariano. Aqui você compartilha receitas, publica experiências, descobre curiosidades e conta com uma IA pensada para esse estilo de vida.",
    },
  },
  {
    element: "#bottom-nav-explore",
    popover: {
      title: "Novo: mapa vegano 🗺️",
      description:
        "Encontre lugares e eventos para viver o veganismo pelo Brasil. Toque em Explorar quando quiser.",
      side: "top" as const,
      align: "center" as const,
    },
  },
  {
    element: "#bottom-nav-create",
    popover: {
      title: "Crie e compartilhe ✍️",
      description:
        "Toque no botão verde (+) para fazer um post, publicar uma receita ou adicionar um local ou evento ao mapa.",
      side: "top" as const,
      align: "end" as const,
    },
  },
  {
    element: "#bottom-nav-recipes",
    popover: {
      title: "Receitas 🍽️",
      description:
        "Explore receitas veganas e vegetarianas compartilhadas pela comunidade. Encontre opções por ingrediente, categoria ou tempo de preparo.",
      side: "top" as const,
      align: "start" as const,
    },
  },
  {
    element: "#bottom-nav-chat",
    popover: {
      title: "IA vegana e vegetariana 🤖",
      description:
        "Receba ajuda de uma IA focada em veganismo e vegetarianismo. Tire dúvidas, peça sugestões de receitas e tenha respostas mais alinhadas com a sua alimentação, sem precisar se esforçar muito.",
      side: "top" as const,
      align: "center" as const,
    },
  },
  {
    element: "#nav-avatar",
    popover: {
      title: "Sua conta e curiosidades 💡",
      description:
        "Aqui ficam sua conta, sua assinatura e as Curiosidades sobre veganismo, sustentabilidade e alimentação consciente.",
      side: "bottom" as const,
      align: "end" as const,
    },
  },
];

const desktopSteps = [
  {
    popover: {
      title: "Bem-vindo a VegCom 🌱",
      description:
        "A VegCom é uma comunidade para quem vive ou quer explorar o universo vegano e vegetariano. Aqui você compartilha receitas, publica experiências, descobre curiosidades e conta com uma IA pensada para esse estilo de vida.",
    },
  },
  {
    element: "#nav-link-explore",
    popover: {
      title: "Novo: mapa vegano 🗺️",
      description:
        "Encontre lugares e eventos para viver o veganismo pelo Brasil. Clique aqui para começar a explorar.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
  {
    element: "#post-composer",
    popover: {
      title: "Faça uma publicação",
      description:
        "Aqui você cria e compartilha posts com a comunidade. Divida experiências, dúvidas, descobertas e dicas sobre o mundo vegano e vegetariano.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
  {
    element: "#nav-link-recipes",
    popover: {
      title: "Receitas 🍽️",
      description:
        "Explore receitas veganas e vegetarianas compartilhadas pela comunidade. Encontre opções por ingrediente, categoria ou tempo de preparo.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
  {
    element: "#nav-create",
    popover: {
      title: "Crie e compartilhe 👨‍🍳",
      description:
        "Faça um post, publique uma receita ou adicione um local ou evento ao mapa.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
  {
    element: "#nav-link-chat",
    popover: {
      title: "IA vegana e vegetariana 🤖",
      description:
        "Receba ajuda de uma IA focada em veganismo e vegetarianismo. Tire dúvidas, peça sugestões de receitas e tenha respostas mais alinhadas com a sua alimentação, sem precisar se esforçar muito.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
  {
    element: "#nav-link-curiosities",
    popover: {
      title: "Curiosidades 💡",
      description:
        "Descubra conteúdos sobre veganismo, vegetarianismo, sustentabilidade e alimentação consciente.",
      side: "bottom" as const,
      align: "center" as const,
    },
  },
];
