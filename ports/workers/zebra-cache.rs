// Compare public APIs using the same owned UTF-8 output boundary for every call.
use std::io::{self, Read};
use std::time::{Duration, Instant};
use zebra_mermaid::{render, CacheStats, RenderCache, RenderOptions};

const ENTRIES: usize = 64;
const BYTES: usize = 8 * 1024 * 1024;

#[derive(Default)]
struct Lane {
    calls: usize,
    returned: usize,
    elapsed: Duration,
    stats: CacheStats,
}

impl Lane {
    fn direct(&mut self, source: &str, options: &RenderOptions) -> Option<Vec<u8>> {
        let start = Instant::now();
        let svg = render(source, options).ok().map(|r| r.svg.into_bytes());
        self.elapsed += start.elapsed();
        self.calls += 1;
        self.returned += usize::from(svg.is_some());
        svg
    }

    fn check(&mut self, source: &str, options: &RenderOptions,
             cache: &mut RenderCache, expected: &Option<Vec<u8>>) {
        let before = cache.stats();
        let start = Instant::now();
        let svg = cache.render(source, options).ok().map(|r| r.svg.as_bytes().to_vec());
        self.elapsed += start.elapsed();
        assert!(svg == *expected, "cached output differs at call {}", self.calls);
        let after = cache.stats();
        self.stats.parse_hits += after.parse_hits - before.parse_hits;
        self.stats.parse_misses += after.parse_misses - before.parse_misses;
        self.stats.render_hits += after.render_hits - before.render_hits;
        self.stats.render_misses += after.render_misses - before.render_misses;
        self.stats.uncacheable += after.uncacheable - before.uncacheable;
        self.calls += 1;
        self.returned += usize::from(svg.is_some());
    }

    fn report(&self, name: &str) {
        let s = &self.stats;
        println!(concat!(
            r#"{{"mode":"{}","calls":{},"returned":{},"seconds":{},"#,
            r#""parseHits":{},"parseMisses":{},"renderHits":{},"renderMisses":{},"bypasses":{}}}"#
        ), name, self.calls, self.returned, self.elapsed.as_secs_f64(),
            s.parse_hits, s.parse_misses, s.render_hits, s.render_misses, s.uncacheable);
    }
}

fn main() -> io::Result<()> {
    let options = RenderOptions { now: Some(1768478400000.0), ..Default::default() };
    let changed = RenderOptions { font_size: Some(23.0), now: options.now, ..Default::default() };
    let mut input = io::stdin().lock();
    let mut ordinary = Lane::default();
    let mut wide = Lane::default();
    let mut cache = RenderCache::new(ENTRIES, BYTES);
    let mut docs = Vec::new();
    for index in 0..5790 {
        let mut size = [0; 4];
        input.read_exact(&mut size)?;
        let mut data = vec![0; u32::from_le_bytes(size) as usize];
        input.read_exact(&mut data)?;
        let source = String::from_utf8(data).unwrap();
        let expected = ordinary.direct(&source, &options);
        wide.check(&source, &options, &mut cache, &expected);
        if index < 522 {
            docs.push((source, expected));
        }
    }
    assert_eq!(ordinary.returned, 5634);
    ordinary.report("wideDirect");
    wide.report("wideBounded");

    let mut cache = RenderCache::new(ENTRIES, BYTES);
    let mut first = Lane::default();
    let mut repeat = Lane::default();
    let mut resize = Lane::default();
    let mut restore = Lane::default();
    let mut doc_direct = Lane::default();
    let mut resized_direct = Lane::default();
    let mut differences = 0;
    for (source, expected) in docs {
        assert!(doc_direct.direct(&source, &options) == expected);
        first.check(&source, &options, &mut cache, &expected);
        repeat.check(&source, &options, &mut cache, &expected);
        let larger = resized_direct.direct(&source, &changed);
        differences += usize::from(larger != expected);
        resize.check(&source, &changed, &mut cache, &larger);
        restore.check(&source, &options, &mut cache, &expected);
    }
    assert!(differences > 0);
    doc_direct.report("docsDirect");
    first.report("first");
    repeat.report("repeat");
    resized_direct.report("font23Direct");
    resize.report("font23");
    restore.report("restore");
    println!(r#"{{"entries":{ENTRIES},"maxBytes":{BYTES},"fontChanges":{differences}}}"#);
    Ok(())
}
