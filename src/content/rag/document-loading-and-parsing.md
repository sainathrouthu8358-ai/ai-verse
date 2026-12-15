---
description: How to get PDFs, web pages, Word files and spreadsheets into clean text for RAG, and why parsing quality decides everything downstream.
difficulty: intermediate
keywords: document loading, parsing, PDF extraction, HTML cleaning, OCR, tables, metadata, pypdf, BeautifulSoup
related: rag/rag-architecture, rag/document-chunking, rag/storing-vectors, rag/building-a-rag-pipeline
---

## Introduction

RAG begins before any AI is involved: you have to read your documents. Company knowledge lives in PDFs, web pages, Word files, slide decks, spreadsheets and wikis, none of which are plain text. If the text you extract is jumbled, missing, or full of navigation menus, nothing later in the pipeline can fix it. The rule is old and true: garbage in, garbage out.

## Simple Definition

> **Document loading** reads content from its source (file, URL, database); **parsing** converts it into clean text plus useful metadata such as title, page number and source link.

## Why Is It Important?

Everything downstream is built on this text. A two-column PDF extracted line by line mixes the columns into nonsense. A web page loaded raw includes cookie banners and footers that pollute every chunk. A table flattened into a stream of numbers becomes unanswerable. Better parsing often improves answers more than a fancier model.

## How Does It Work?

```flow
title: Loading and parsing
Source (PDF, HTML, DOCX, CSV, API) -> Loader reads bytes -> Parser extracts text and structure -> Cleaner removes noise -> Attach metadata -> Clean documents ready for chunking
```

In practice the parser depends on the source type:

```mermaid
%% title: Choosing a loader and parser by source type
flowchart TD
    S(["Source document"]):::client --> T{"Type?"}
    T -- "PDF" --> PT{"Selectable text?"}
    PT -- "Yes" --> P1["Text extraction"]:::service
    PT -- "No: scanned" --> P2["OCR"]:::ai
    T -- "HTML" --> P3["Parse DOM,<br/>keep main content"]:::service
    T -- "Office, CSV, DB, API" --> P4["Dedicated parser<br/>or format as text"]:::service
    P1 --> CL["Clean up<br/>headers, footers, duplicates"]:::service
    P2 --> CL
    P3 --> CL
    P4 --> CL
    CL --> M["Attach metadata<br/>source, title, page, doc_id"]:::service
    M --> OUT(["Ready for chunking"]):::ok
```

### Common formats

| Format | Typical approach | Watch out for |
|---|---|---|
| Text-based PDF | Text extraction library | Columns, headers/footers on every page, hyphenated line breaks |
| Scanned PDF or images | **OCR** (optical character recognition, which reads text from images) | Errors on poor scans; slower |
| HTML pages | Parse the DOM, keep the main content | Menus, ads, cookie banners, duplicated templates |
| Word and slides | Dedicated parsers, or convert to PDF/Markdown | Speaker notes, embedded images |
| Spreadsheets and CSV | Convert rows to sentences or small records | Losing column headers; huge sheets |
| Markdown and wikis | Keep headings; they guide chunking | Broken internal links |
| Databases and APIs | Query and format records as text | Stale snapshots |

### Keep structure where you can

Headings, lists and tables carry meaning. Converting to **Markdown** (headings as `#`, tables as pipes) preserves structure so the chunker can split at sensible boundaries (see [Document Chunking](/topics/rag/document-chunking)).

### Metadata

Capture it now, since you cannot recover it later. Useful fields: `source` (URL or path), `title`, `page`, `section`, `updated_at`, `doc_id`, and access labels such as `team` or `language`. Metadata powers citations and [metadata filtering](/topics/embeddings/metadata-filtering).

### Clean-up

Remove repeated headers and footers, normalise whitespace, fix broken hyphenation, drop empty pages, and de-duplicate near-identical documents. Duplicates waste space and crowd real results out of the top-k.

## Real-World Examples

- **Help-center export:** HTML articles with a sidebar and footer. Extracting only the `<article>` element avoids indexing the same menu hundreds of times.
- **Product manuals:** scanned PDFs need OCR; tables of specifications are converted to Markdown so "max load" can be found.
- **Price list spreadsheet:** each row becomes "Product: X. Size: Y. Price: Z." so a chunk stands alone and makes sense.

## Practical Applications

Build a small loader per source type that returns a common shape: `{ text, metadata }`. Run it on a schedule, store a content hash so unchanged files are skipped, and spot-check the output by reading ten parsed documents yourself before indexing thousands.

## Code Examples

PDF and HTML loaders in Python.

```python
# pip install pypdf requests beautifulsoup4
import requests
from bs4 import BeautifulSoup
from pypdf import PdfReader

def load_pdf(path: str) -> list[dict]:
    reader = PdfReader(path)
    docs = []
    for i, page in enumerate(reader.pages, start=1):
        text = (page.extract_text() or "").strip()
        if text:
            docs.append({"text": text, "metadata": {"source": path, "page": i}})
    return docs

def load_html(url: str) -> dict:
    html = requests.get(url, timeout=15).text
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
        tag.decompose()                           # strip page chrome
    main = soup.find("article") or soup.body or soup
    text = "\n".join(line.strip() for line in main.get_text("\n").splitlines() if line.strip())
    title = soup.title.string.strip() if soup.title and soup.title.string else url
    return {"text": text, "metadata": {"source": url, "title": title}}

docs = load_pdf("returns-policy.pdf") + [load_html("https://example.com/help/shipping")]
for d in docs[:2]:
    print(d["metadata"], d["text"][:200])
```

Always print a sample. If `extract_text()` returns empty strings for every page, the PDF is probably scanned and needs OCR.

## Related Terminology

- **Loader:** code that fetches raw content.
- **Parser:** code that converts a format into text and structure.
- **OCR:** reading text out of images.
- **Boilerplate:** repeated page furniture (menus, footers).
- **Content hash:** a fingerprint used to detect changed files.

## Common Mistakes and Limitations

- Never looking at the extracted text; silent failures are common.
- Indexing whole web pages including navigation.
- Flattening tables so the numbers lose their labels.
- Throwing away metadata, then being unable to cite sources.
- Ignoring document versions, so old and new policies both get retrieved.

## Related Topics

- [RAG Architecture](/topics/rag/rag-architecture)
- [Document Chunking](/topics/rag/document-chunking)
- [Generating Embeddings](/topics/rag/generating-embeddings)
- [Metadata Filtering](/topics/embeddings/metadata-filtering)

## Summary

Loading and parsing turn messy real-world files into clean text with metadata. Preserve structure, strip boilerplate, keep sources and page numbers, and always inspect samples. Good parsing is the cheapest quality win in RAG.
