// Saca las capturas de los proyectos (PNG crudos en scripts/.shots-raw/), con reduced motion
// para tomar el estado final de las animaciones. Después: npm run shots (optimiza con sharp).
// Uso (desde la raíz del proyecto, las rutas son relativas al directorio donde se abrió la sesión):
//   playwright-cli open && playwright-cli run-code --filename=scripts/capture-projects.js
async (page) => {
  const OUT = "scripts/.shots-raw";
  // Si cambian los proyectos, actualizar también src/content/projects.ts.
  const PROJECTS = [
    {
      slug: "lucido",
      url: "https://lucido-detailing-demo.santinooliveto1.workers.dev/",
      sections: ["#top", "#servicios", "#resultados", "#showroom"],
      mode: "scroll",
    },
    {
      slug: "bar-bandas",
      url: "https://demo-bar-bandas.santinooliveto1.workers.dev/",
      sections: ["#inicio", "#agenda", "#carta", "#galeria"],
      mode: "hash",
    },
  ];

  const browser = page.context().browser();
  const shoot = async (viewport, run) => {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, reducedMotion: "reduce" });
    const p = await ctx.newPage();
    try {
      await run(p);
    } finally {
      await ctx.close();
    }
  };

  for (const project of PROJECTS) {
    await shoot({ width: 1440, height: 900 }, async (p) => {
      for (const [i, section] of project.sections.entries()) {
        if (project.mode === "hash") {
          await p.goto(project.url + section, { waitUntil: "networkidle" });
        } else {
          if (i === 0) await p.goto(project.url, { waitUntil: "networkidle" });
          await p.evaluate((sel) => {
            const el = document.querySelector(sel);
            window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY);
          }, section);
        }
        await p.waitForTimeout(1800);
        await p.screenshot({ path: `${OUT}/${project.slug}-${i + 1}.png` });
      }
    });
    await shoot({ width: 390, height: 844 }, async (p) => {
      await p.goto(project.url, { waitUntil: "networkidle" });
      await p.waitForTimeout(1800);
      await p.screenshot({ path: `${OUT}/${project.slug}-mobile.png` });
    });
  }
  return "ok";
}
