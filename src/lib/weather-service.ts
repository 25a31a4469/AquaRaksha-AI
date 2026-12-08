import { HackathonScenarioId, WeatherForecastDay, WeatherReport } from '@/types/aquaraksha';
import { getDistrictById } from './ap-districts';
import { buildDemoWeather } from './demo-data';

function mapWmoCodeToCondition(code: number, rainMm: number): WeatherForecastDay['condition'] {
  if (code >= 95) return 'storm';
  if (rainMm >= 35 || code >= 65) return 'heavy_rain';
  if (rainMm >= 3 || (code >= 51 && code <= 64) || (code >= 80 && code <= 82)) return 'rain';
  if (code >= 2 && code <= 48) return 'cloudy';
  return 'clear';
}

export async function fetchDistrictWeather(
  districtId: string,
  village?: string,
  scenario: HackathonScenarioId = 'DEFAULT_FARM'
): Promise<WeatherReport> {
  const district = getDistrictById(districtId);
  const villageName = village || district.villages[0]?.nameEn || district.nameEn;

  // For Hackathon Scenarios A or C, return deterministic scenario weather so judges see immediate effect
  if (scenario === 'SCENARIO_C_HEAVY_RAIN' || scenario === 'SCENARIO_A_HEALTHY') {
    return buildDemoWeather(district.id, villageName, scenario);
  }

  // Try live OpenWeatherMap if server-side key exists
  const openWeatherKey = process.env.OPENWEATHER_API_KEY;
  if (openWeatherKey) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${district.lat}&lon=${district.lon}&units=metric&appid=${openWeatherKey}`,
        { signal: controller.signal, cache: 'no-store' }
      );
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const first = data.list?.[0];
        if (first) {
          const currentTempC = Number((first.main?.temp ?? 30).toFixed(1));
          const humidityPct = Math.round(first.main?.humidity ?? 72);
          const windKmh = Number(((first.wind?.speed ?? 3) * 3.6).toFixed(1));
          const next8Slots = (data.list || []).slice(0, 8);
          const rain24h = Number(
            next8Slots
              .reduce((sum: number, item: { rain?: { '3h'?: number } }) => sum + (item.rain?.['3h'] || 0), 0)
              .toFixed(1)
          );
          const heavyRain = rain24h >= 35;
          const storm = windKmh >= 40;

          return {
            districtId: district.id,
            village: villageName,
            timestamp: new Date().toISOString(),
            currentTempC,
            humidityPct,
            windKmh,
            rainfallNext24hMm: rain24h,
            heavyRainWarning: heavyRain,
            stormWarning: storm,
            condition: storm ? 'storm' : heavyRain ? 'heavy_rain' : rain24h > 2 ? 'rain' : 'cloudy',
            source: 'OPENWEATHER_LIVE',
            isDemo: false,
            forecast: [
              {
                date: new Date().toISOString().slice(0, 10),
                tempMaxC: currentTempC + 1.5,
                tempMinC: currentTempC - 4,
                rainMm: rain24h,
                windKmh,
                condition: heavyRain ? 'heavy_rain' : rain24h > 2 ? 'rain' : 'clear',
              },
            ],
            impactSummary: heavyRain
              ? {
                  te: `రాబోయే 24 గంటల్లో ${rain24h} mm భారీ వర్షం పడే అవకాశం ఉంది. లవణీయత మరియు ఆక్సిజన్ తగ్గే ప్రమాదం ఉంది.`,
                  en: `${rain24h} mm heavy rain expected in next 24h. Salinity and DO may drop.`,
                  hi: `अगले 24 घंटों में ${rain24h} mm भारी बारिश की संभावना है।`,
                }
              : {
                  te: `ప్రస్తుత ఉష్ణోగ్రత ${currentTempC}°C, వర్షం ${rain24h} mm అంచనా. చెరువు స్థితి సాధారణంగా ఉంది.`,
                  en: `Current temp ${currentTempC}°C with ${rain24h} mm rain expected in 24h.`,
                  hi: `वर्तमान तापमान ${currentTempC}°C और 24 घंटे में ${rain24h} mm बारिश का अनुमान है।`,
                },
            recommendedAction: heavyRain
              ? {
                  te: 'చెరువు గట్లు, అవుట్‌లెట్ పైపులు మరియు ఏరేటర్లు సిద్ధంగా ఉంచండి.',
                  en: 'Inspect pond bunds, drainage outlets, and aerator backup power.',
                  hi: 'तालाब की मेड़ और निकासी पाइप की जांच करें।',
                }
              : {
                  te: 'రోజువారీ ఉదయం, సాయంత్రం నీటి పరీక్షను కొనసాగించండి.',
                  en: 'Continue routine morning and evening water monitoring.',
                  hi: 'नियमित सुबह और शाम की पानी जांच जारी रखें।',
                },
          };
        }
      }
    } catch {
      // Fall through to Open-Meteo or Demo fallback
    }
  }

  // Try free keyless Open-Meteo live weather API with fast timeout
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=Asia%2FKolkata&forecast_days=3`;
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      const cur = data.current;
      const daily = data.daily;
      if (cur && daily) {
        const currentTempC = Number((cur.temperature_2m ?? 29).toFixed(1));
        const humidityPct = Math.round(cur.relative_humidity_2m ?? 70);
        const windKmh = Number((cur.wind_speed_10m ?? 12).toFixed(1));
        const rain24h = Number((daily.precipitation_sum?.[0] ?? 0).toFixed(1));
        const heavyRain = rain24h >= 35;
        const storm = windKmh >= 45 || (cur.weather_code ?? 0) >= 95;

        const forecast: WeatherForecastDay[] = (daily.time || []).map(
          (date: string, i: number) => {
            const rainMm = Number((daily.precipitation_sum?.[i] ?? 0).toFixed(1));
            const wMax = Number((daily.wind_speed_10m_max?.[i] ?? windKmh).toFixed(1));
            const code = Number(daily.weather_code?.[i] ?? 0);
            return {
              date,
              tempMaxC: Number((daily.temperature_2m_max?.[i] ?? currentTempC).toFixed(1)),
              tempMinC: Number((daily.temperature_2m_min?.[i] ?? currentTempC - 5).toFixed(1)),
              rainMm,
              windKmh: wMax,
              condition: mapWmoCodeToCondition(code, rainMm),
            };
          }
        );

        return {
          districtId: district.id,
          village: villageName,
          timestamp: new Date().toISOString(),
          currentTempC,
          humidityPct,
          windKmh,
          rainfallNext24hMm: rain24h,
          heavyRainWarning: heavyRain,
          stormWarning: storm,
          condition: mapWmoCodeToCondition(Number(cur.weather_code ?? 0), rain24h),
          source: 'OPEN_METEO_LIVE',
          isDemo: false,
          forecast,
          impactSummary: heavyRain
            ? {
                te: `${district.nameTe} (${villageName}) ప్రాంతంలో ${rain24h} mm భారీ వర్ష సూచన ఉంది. చెరువులో లవణీయత, pH మరియు ఆక్సిజన్ పడిపోవచ్చు.`,
                en: `Heavy rain (${rain24h} mm) forecast in ${villageName}. Watch for salinity and DO drops.`,
                hi: `${villageName} में ${rain24h} mm भारी बारिश का अनुमान है।`,
              }
            : {
                te: `${district.nameTe}లో వాతావరణం ${currentTempC}°C వద్ద ఉంది, వర్షం ${rain24h} mm. చెరువుకు పెద్ద వాతావరణ ప్రమాదం లేదు.`,
                en: `Live weather in ${villageName}: ${currentTempC}°C, ${rain24h} mm rain expected today.`,
                hi: `${villageName} का मौसम ${currentTempC}°C है और ${rain24h} mm बारिश का अनुमान है।`,
              },
          recommendedAction: heavyRain
            ? {
                te: 'చెరువు గట్లు మరియు నీరు బయటకు వెళ్లే మార్గాలను పరిశీలించండి. ఏరేటర్లను సిద్ధంగా ఉంచండి.',
                en: 'Inspect pond bunds and drainage outlets; keep aerators ready.',
                hi: 'तालाब की मेड़ और निकासी मार्ग की जांच करें।',
              }
            : {
                te: 'సాధారణ ఉదయం, సాయంత్రం నీటి పరీక్షను కొనసాగించండి.',
                en: 'Continue normal daily water checks.',
                hi: 'नियमित दैनिक पानी जांच जारी रखें।',
              },
        };
      }
    }
  } catch {
    // Offline or blocked — fall back cleanly to clearly-labeled DEMO WEATHER
  }

  return buildDemoWeather(district.id, villageName, scenario);
}
