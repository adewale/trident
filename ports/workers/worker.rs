// Native Rust comparisons, same framing and timing as probes/worker.rs.
use std::io::{self, Read, Write};

#[cfg(feature = "limurs")]
use std::time::Duration;
use std::time::{SystemTime, UNIX_EPOCH};

const NOW_MS: u64 = 1_768_478_400_000;

#[cfg(feature = "rune")]
fn renderer() -> impl Fn(&str) -> Result<String, pele_core::RenderError> {
    |text| pele_core::render(text).map(|rendered| rendered.svg)
}

#[cfg(feature = "fermaid")]
fn renderer() -> impl Fn(&str) -> Result<String, fermaid::Error> {
    let options = fermaid::RenderOptions {
        now: Some(NOW_MS as f64),
        ..Default::default()
    };
    move |text| fermaid::render(text, &options).map(|rendered| rendered.svg)
}

#[cfg(feature = "nexmoe")]
fn renderer() -> impl Fn(&str) -> Result<String, pele_rs::Error> {
    let options = pele_rs::RenderOptions {
        now: Some(NOW_MS as f64),
        ..Default::default()
    };
    move |text| pele_rs::render(text, &options).map(|rendered| rendered.svg)
}

#[cfg(feature = "typst")]
fn renderer() -> impl Fn(&str) -> Result<String, pele_rs::PeleError> {
    let options = pele_rs::RenderOptions {
        now: Some(NOW_MS as f64),
        time_zone: Some("UTC".into()),
        ..Default::default()
    };
    move |text| pele_rs::render(text, &options).map(|rendered| rendered.svg)
}

#[cfg(feature = "limurs")]
fn renderer() -> impl Fn(&str) -> Result<String, limu::Error> {
    let options = limu::layout::Options {
        now: Some(UNIX_EPOCH + Duration::from_millis(NOW_MS)),
        ..Default::default()
    };
    let svg = limu::scene::svg::Options::default();
    move |text| {
        let scene = limu::layout(text, &options)?;
        Ok(limu::scene::svg::render(&scene, &svg))
    }
}


#[cfg(feature = "zebra")]
fn renderer() -> impl Fn(&str) -> Result<String, zebra_mermaid::Error> {
    let options = zebra_mermaid::RenderOptions {
        now: Some(NOW_MS as f64),
        ..Default::default()
    };
    move |text| zebra_mermaid::render(text, &options).map(|rendered| rendered.svg)
}

#[cfg(feature = "vijay")]
fn renderer() -> impl Fn(&str) -> Result<String, pele::compat::PeleError> {
    use pele::compat::{Engine, RenderOptions, text::MetricsResources};
    let engine = Engine::with_builtins();
    let mut options = RenderOptions::default();
    options.render.now = Some(NOW_MS as f64);
    move |text| {
        engine.render_source(text, &options, &mut MetricsResources)
            .map(|result| result.rendered.svg)
    }
}

#[cfg(feature = "pelago")]
fn renderer() -> impl Fn(&str) -> Result<String, String> {
    let options = pelago::RenderOptions { raw: true, ..Default::default() };
    move |text| pelago::render(text, &options).map(|v| v.svg).map_err(|e|format!("{e:?}"))
}
#[cfg(feature = "hexuria")]
fn renderer() -> impl Fn(&str) -> Result<String, String> {
    |text| pele::render(text).map(|v| v.svg).map_err(|e|format!("{e:?}"))
}
#[cfg(feature = "subset")]
fn renderer() -> impl Fn(&str) -> Result<String, String> {
    let options = pele::RenderOptions::default();
    move |text| pele::render(text, &options).map(|v| v.svg).map_err(|e|format!("{e:?}"))
}
#[cfg(feature = "pelers")]
fn renderer() -> impl Fn(&str) -> Result<String, String> {
    let options = pelers::RenderOptions { now: Some(NOW_MS as f64), ..Default::default() };
    move |text| {
        let model = pelers::parse(text).map_err(|e|format!("{e:?}"))?;
        pelers::render_with(&model, &options).map(|v| v.svg).map_err(|e|format!("{e:?}"))
    }
}

fn main() -> io::Result<()> {
    assert_eq!(SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_millis(), NOW_MS as u128);
    let draw = renderer();
    let mut input = io::stdin().lock();
    let mut output = io::stdout().lock();
    let mut size = [0; 4];
    while input.read(&mut size[..1])? != 0 {
        input.read_exact(&mut size[1..])?;
        let mut text = vec![0u8; u32::from_le_bytes(size) as usize];
        input.read_exact(&mut text)?;
        let svg = draw(std::str::from_utf8(&text).unwrap()).unwrap_or_default();
        output.write_all(&u32::try_from(svg.len()).unwrap().to_le_bytes())?;
        output.write_all(svg.as_bytes())?;
        output.flush()?;
    }
    Ok(())
}
