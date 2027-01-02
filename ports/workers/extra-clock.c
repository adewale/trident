#include <time.h>
extern int __real_clock_gettime(clockid_t, struct timespec *);
int __wrap_clock_gettime(clockid_t id, struct timespec *time) {
  if (id != CLOCK_REALTIME) return __real_clock_gettime(id, time);
  *time=(struct timespec){1768478400,0};
  return 0;
}
