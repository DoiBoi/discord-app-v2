const { subWeeks, startOfWeek, endOfWeek } = require("date-fns");
const { ids } = require("./config");
const { supabase } = require("./supabase/supabase_client");

const LOGTABLE = ids.log;
const PERPAGE = 25;
const RPC = ids.log_rpc;

const vancouverDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Vancouver",
});

function todayVancouver() {
  return vancouverDate.format(new Date());
}

function isValidDate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

const Currency = Object.freeze({
  USD: "usd",
  RBX: "rbx",
});

async function appendLog(amount, currency, date) {
  const day = date ?? todayVancouver();
  const { data: fetchData, error: fetchError } = await supabase
    .from(LOGTABLE)
    .select("*")
    .eq("date", day)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`An error occured in fetching date ${fetchError.message}`);
  }

  let new_amount = amount;
  if (fetchData) {
    new_amount +=
      currency == Currency.USD
        ? (fetchData.amount_usd ?? 0)
        : (fetchData.amount_rbx ?? 0);
  }

  let payload = {
    date: day,
  };

  if (fetchData) payload.id = fetchData.id;

  if (currency == Currency.USD) {
    payload.amount_usd = new_amount;
  } else {
    payload.amount_rbx = new_amount;
  }

  const { data, error } = await supabase
    .from(LOGTABLE)
    .upsert(payload)
    .select();

  console.log(data);

  if (error) {
    throw new Error(`An error occured in appendLog! ${error.message}`);
  }

  return data[0];
}

function getWeekStartKey(dateInput) {
  const date = new Date(dateInput);
  const diff = date.getDate() - date.getDay();
  const weekStart = new Date(date.getFullYear(), date.getMonth(), diff);

  const year = weekStart.getFullYear();
  const month = String(weekStart.getMonth() + 1).padStart(2, "0");
  const day = String(weekStart.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekEndKey(dateInput) {
  const date = new Date(dateInput);
  const diff = date.getDate() + (6 - date.getDay());
  const weekEnd = new Date(date.getFullYear(), date.getMonth(), diff);

  const year = weekEnd.getFullYear();
  const month = String(weekEnd.getMonth() + 1).padStart(2, "0");
  const day = String(weekEnd.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


async function getMonthReport(date = new Date()) {
  const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const endOfMonth = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );

  const { data, error } = await supabase
    .from(LOGTABLE)
    .select("*", { count: "exact" })
    .gte("date", startOfMonth.toISOString())
    .lte("date", endOfMonth.toISOString());

  if (error)
    throw new Error(
      `An error occured in fetching monthly report ${error.message}`,
    );

  const groupedByWeek = data.reduce((acc, entry) => {
    const weekKey = getWeekStartKey(entry.date);

    if (!acc[weekKey]) {
      acc[weekKey] = [];
    }
    entry.day = (new Date(entry.date)).toLocaleDateString("en-CA", { weekday: "short" });
    acc[weekKey].push(entry);

    return acc;
  }, {});


  return groupedByWeek;
}

async function getLog(params = {}) {
  let query = supabase.from(LOGTABLE).select("*", { count: "exact" });

  if (Object.hasOwn(params, "date")) {
    const [day, month, year] = params.date.split("/").map(Number);

    const startDate = new Date(year, month - 1, day, 0, 0, 0, 0);

    const endDate = new Date(year, month - 1, day, 23, 59, 59, 999);
    query
      .gte("date", startDate.toISOString())
      .lte("date", endDate.toISOString());
  }

  if (Object.hasOwn(params, "index")) {
    query.range(params.index * PERPAGE, (params.index + 1) * PERPAGE);
  }

  query.order("date", { ascending: true });

  const { data, count, error } = await query;

  if (error) {
    throw new Error(`An error occured in getLog ${error.message}`);
  }

  return { data: data, count: Math.floor(count / PERPAGE) };
}

async function getWeekReport(week = 0) {
  let { data, error } = await supabase.rpc(RPC, {
    week: week,
  });

  if (error) {
    throw new Error(
      `An error occured in getWeekReport ${error.message}\n${error.details}\n${error.hint}`,
    );
  }

  data = data[0];
  console.log(data);
  return { data: data.days, count: data.count - 1 };
}

module.exports = {
  appendLog,
  getLog,
  getWeekReport,
  Currency,
  getMonthReport,
  isValidDate,
  todayVancouver,
};
