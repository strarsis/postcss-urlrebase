const postcss = require('postcss')

const plugin = require('./')

async function run (input, output, opts = { }) {
  let result = await postcss([plugin(opts)]).process(input, { from: undefined })
  expect(result.css).toEqual(output)
  expect(result.warnings()).toHaveLength(0)
}


it('rewrites simple URL', async () => {
  await run(
    `.test{ background: url("images/test.jpg"); }`,
    `.test{ background: url("https://example.com/images/test.jpg"); }`,
    { rootUrl: 'https://example.com' }
  )
})

it('skips host-relative URLs (enabled by default)', async () => {
  await run(
    `.test{ background: url("/images/test.jpg"); }`,
    `.test{ background: url("/images/test.jpg"); }`,
    { rootUrl: 'https://example.com' }
  )
})

it('does not skip host-relative URLs when disabled', async () => {
  await run(
    `.test{ background: url("/images/test.jpg"); }`,
    `.test{ background: url("https://example.com/images/test.jpg"); }`,
    { rootUrl: 'https://example.com', skipHostRelativeUrls: false, }
  )
})

it('skips already absolute URLs', async () => {
  await run(
    `.test{ background: url("https://example.com/images/test.jpg"); }`,
    `.test{ background: url("https://example.com/images/test.jpg"); }`,
    { rootUrl: 'https://example.com' }
  )
})

it('rewrites complex relative URLs', async () => {
  await run(
    `.test{ background: url("../../images/test.jpg"); }`,
    `.test{ background: url("https://example.com/wp/images/test.jpg"); }`,
    { rootUrl: 'https://example.com/wp/wp-themes/test/' }
  )
})

it('rewrites multiple simple URLs in one declaration', async () => {
  await run(
    `.test{ background: url("images/test.jpg"); mask: url("images/layout/shape.svg") center/contain no-repeat; }`,
    `.test{ background: url("https://example.com/images/test.jpg"); mask: url("https://example.com/images/layout/shape.svg") center/contain no-repeat; }`,
    { rootUrl: 'https://example.com' }
  )
})

it('does not rebase fragment-only URLs', async () => {
  await run(
    `.test{ filter: url(#blur) url("filters.svg#blur") url('#shadow'); }`,
    `.test{ filter: url(#blur) url("https://example.com/theme/filters.svg#blur") url('#shadow'); }`,
    { rootUrl: 'https://example.com/theme/style.css' }
  )
})

it('preserves whitespace in fragment-only URLs', async () => {
  await run(
    `.test{ filter: url( "#a" ); }`,
    `.test{ filter: url( "#a" ); }`,
    { rootUrl: 'https://example.com/theme/style.css' }
  )
})

it('leaves an empty url() unchanged', async () => {
  await run(
    `.test{ background: url(); }`,
    `.test{ background: url(); }`,
    { rootUrl: 'https://example.com/theme/style.css' }
  )
})

it('leaves url("") unchanged', async () => {
  await run(
    `.test{ background: url(""); }`,
    `.test{ background: url(""); }`,
    { rootUrl: 'https://example.com/theme/style.css' }
  )
})

it('rebases only relative URLs in a mixed declaration', async () => {
  await run(
    `.test{ mask: url(#m), url(img/a.png); }`,
    `.test{ mask: url(#m), url(https://example.com/theme/img/a.png); }`,
    { rootUrl: 'https://example.com/theme/style.css' }
  )
})


it('skips what is not an URL', async () => {
  await run(
    `.test{ background: red; }`,
    `.test{ background: red; }`,
    { rootUrl: 'https://example.com/' }
  )
})

it('works with empty declaration', async () => {
  await run(
    `.test{}`,
    `.test{}`,
    { rootUrl: 'https://example.com/' }
  )
})

it('works with empty input', async () => {
  await run(
    ``,
    ``,
    { rootUrl: 'https://example.com/' }
  )
})
