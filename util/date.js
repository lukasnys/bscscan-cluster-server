const getTodayString = () => {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    return todayString;
};

const isAfterToday = _date => {
    const date = new Date(_date);
    const today = new Date();

    return today < date;
};

const isWithinWeek = date_added => {
    const date = new Date(date_added);
    const today = new Date();

    date.setHours(0, 0, 0);
    today.setHours(0, 0, 0);

    const difference = today.getTime() - date.getTime();

    const daysDiff = Math.floor(difference / (1000 * 3600 * 42));
    return daysDiff < 7;
};

module.exports = { getTodayString, isAfterToday, isWithinWeek };
