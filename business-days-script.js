function isClosedWithinThreeBusinessDays(openedAt, closedAt) {
    if (!openedAt || !closedAt) return false;

    var start = new GlideDateTime();
    start.setDisplayValue(openedAt);

    var end = new GlideDateTime();
    end.setDisplayValue(closedAt);

    if (end.before(start)) return false;

    // If end date is a weekend, return false immediately
    var endDay = end.getDayOfWeekLocalTime();
    if (endDay === 6 || endDay === 7) return false;

    var businessDays = 0;
    var current = new GlideDateTime();
    current.setDisplayValue(openedAt);
    current.addDaysLocalTime(1);

    while (current.onOrBefore(end)) {
        var dayOfWeek = current.getDayOfWeekLocalTime(); // 1=Mon ... 6=Sat, 7=Sun
        if (dayOfWeek !== 6 && dayOfWeek !== 7) {
            businessDays++;
        }
        if (businessDays >= 3) return false;
        current.addDaysLocalTime(1);
    }

    return true;
}

var results = [];
var gr = new GlideRecord('sc_req_item');
gr.addEncodedQuery('stateIN3,4');
gr.query();
gs.info('TA 02: ' + gr.getRowCount());
var count = 0;

while (gr.next()) {
    var openedAt = gr.getValue('opened_at'); // e.g. "2024-03-01 09:00:00"
    var closedAt = gr.getValue('closed_at'); // e.g. "2024-03-04 10:00:00"
    gs.info('TA 03: ' + isClosedWithinThreeBusinessDays(openedAt, closedAt));
    count++;

    if (isClosedWithinThreeBusinessDays(openedAt, closedAt)) {
        results.push({
            number: gr.getValue('number'),
            opened_at: openedAt,
            closed_at: closedAt,
			sys_id: gr.getValue('sys_id')
        });
    }
}

gs.info('TA 01: ' + JSON.stringify(results));
gs.info('TA 04: ' + results.length);

var numbers = [];
for (var i in results) {
    gs.info(numbers.push(results[i].sys_id + ''));
}
gs.info('TA 07: ' + numbers);
