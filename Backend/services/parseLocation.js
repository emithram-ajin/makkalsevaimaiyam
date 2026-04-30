import axios from 'axios';

export async function extractLatLng(url) {
  if (!url) return null;
  let s = url.trim();
  console.log("Parsing Location Link:", s);

  try {
    let finalUrl = s;
    let html = "";

    // Only attempt to fetch if it looks like a URL
    if (s.startsWith("http") || s.includes(".gl/") || s.includes("google.com")) {
      const response = await axios.get(s, { 
        timeout: 10000,
        headers: {
          'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
          'Accept': 'text/html'
        }
      });
      html = response.data;
      finalUrl = response.request.res.responseUrl || s;
    }

    // 2. The "Social Media" Secret: Look for the Static Map Image
    // This is how WhatsApp/Facebook show the map preview. It ALWAYS has coordinates.
    const socialMatch = html.match(/https:\/\/maps\.googleapis\.com\/maps\/api\/staticmap\?center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/) ||
                        html.match(/https:\/\/maps\.google\.com\/maps\/api\/staticmap\?center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/) ||
                        html.match(/&center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/);
    
    if (socialMatch) {
      console.log("Found via Social Preview:", socialMatch[1], socialMatch[2]);
      return { lat: socialMatch[1], lng: socialMatch[2] };
    }

    // 3. Look for the OG:Image meta tag
    const ogMatch = html.match(/property="og:image" content="[^"]+center=(-?\d+\.\d+)%2C(-?\d+\.\d+)/);
    if (ogMatch) {
      return { lat: ogMatch[1], lng: ogMatch[2] };
    }

    // 4. Pattern E: DMS Format (Degrees, Minutes, Seconds) - e.g., 9°13'27.5"N 77°11'36.6"E
    const dmsRegex = /(\d+)°(\d+)'([\d.]+)"([NSEW])/g;
    const dmsMatches = [...(finalUrl + html).matchAll(dmsRegex)];
    
    if (dmsMatches.length >= 2) {
      const convert = (d, m, s, dir) => {
        let dd = parseInt(d) + parseInt(m)/60 + parseFloat(s)/3600;
        if (dir === 'S' || dir === 'W') dd = dd * -1;
        return dd.toFixed(6);
      };
      console.log("Found via DMS Format");
      return { 
        lat: convert(dmsMatches[0][1], dmsMatches[0][2], dmsMatches[0][3], dmsMatches[0][4]),
        lng: convert(dmsMatches[1][1], dmsMatches[1][2], dmsMatches[1][3], dmsMatches[1][4])
      };
    }

    // 5. Fallback to standard patterns
    const patterns = [
      /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
      /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
      /@(-?\d+\.\d+),(-?\d+\.\d+)/,
      /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/, // Raw decimal pair
      /\[(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)\]/
    ];

    for (const p of patterns) {
      const m = finalUrl.match(p) || html.match(p);
      if (m) return { lat: m[1], lng: m[2] };
    }

    console.log("No coordinates found in social preview or URL.");
  } catch (err) {
    console.error("Link resolution failed:", err.message);
  }
  return null;
}
