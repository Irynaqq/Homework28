const DEFAULT_SETTINGS = {
  containerId: '#carousel',
  slideId: '.slide',
  interval: 2000,
  isPlaying: true,
  pauseOnHover: false,
  swipeThreshold: 100
}

class Carousel {
  #currentSlide = 0
  #SLIDES_COUNT = 0
  #timerId = null
  #settings = DEFAULT_SETTINGS

  container = null
  slides = []
  indicators = []
  isPlaying = true
  TIMER_INTERVAL = 2000
  pauseOnHover = false

  constructor(options = {}) {
    const settings = { ...DEFAULT_SETTINGS, ...options }
    this.#settings = settings
    this.TIMER_INTERVAL = settings.interval
    this.isPlaying = settings.isPlaying
    this.pauseOnHover = !!settings.pauseOnHover

    this.container = document.querySelector(settings.containerId)
    if (!this.container) {
      throw new TypeError(`Carousel: container "${settings.containerId}" not found`)
    }

    this.slides = Array.from(this.container.querySelectorAll(settings.slideId))
    if (!this.slides.length) {
      throw new TypeError(`Carousel: no slides by selector "${settings.slideId}"`)
    }
    this.#SLIDES_COUNT = this.slides.length

    if (!this.container.querySelector('.slides')) {
      const wrap = document.createElement('div')
      wrap.className = 'slides'
      this.slides.forEach(s => wrap.appendChild(s))
      this.container.appendChild(wrap)
    }

    this.#buildControls()
    this.#buildIndicators()

    this.#bindControls()
    this.#bindKeyboard()
    this.#bindHoverPause()
  }

  init() {
    this.slides.forEach(s => s.classList.remove('active'))
    this.indicators.forEach(i => i.classList.remove('active'))
    this.slides[0].classList.add('active')
    if (this.indicators[0]) this.indicators[0].classList.add('active')
    this.#currentSlide = 0

    if (this.isPlaying) this.#startTimer()
  }

  next() {
    this.#gotoNth(this.#currentSlide + 1)
  }

  prev() {
    this.#gotoNth(this.#currentSlide - 1)
  }

  pause() {
    if (this.#timerId) {
      clearInterval(this.#timerId)
      this.#timerId = null
    }
    this.isPlaying = false
    this.#updatePauseIcons()
  }

  play() {
    if (!this.#timerId) {
      this.#startTimer()
    }
    this.isPlaying = true
    this.#updatePauseIcons()
  }

  pausePlay() {
    this.isPlaying ? this.pause() : this.play()
  }


  #startTimer() {
    this.#timerId = window.setInterval(() => this.next(), this.TIMER_INTERVAL)
  }

  #buildControls() {
    const controls = document.createElement('div')
    controls.id = 'controls-container'

    const pauseBtn = document.createElement('button')
    pauseBtn.id = 'pause-btn'
    pauseBtn.setAttribute('aria-label', 'Pause/Play')
    const pauseIcon = document.createElement('i')
    pauseIcon.id = 'fa-pause-icon'
    pauseIcon.style.opacity = this.isPlaying ? '1' : '0'
    const playIcon = document.createElement('i')
    playIcon.id = 'fa-play-icon'
    playIcon.style.opacity = this.isPlaying ? '0' : '1'
    pauseBtn.append(pauseIcon, playIcon)

    const prevBtn = document.createElement('button')
    prevBtn.id = 'prev-btn'
    prevBtn.setAttribute('aria-label', 'Previous')

    const nextBtn = document.createElement('button')
    nextBtn.id = 'next-btn'
    nextBtn.setAttribute('aria-label', 'Next')

    controls.append(pauseBtn, prevBtn, nextBtn)
    this.container.appendChild(controls)
  }

  #buildIndicators() {
    const ol = document.createElement('ol')
    ol.className = 'indicators'
    ol.id = 'indicators-container'
    this.indicators = []

    for (let i = 0; i < this.#SLIDES_COUNT; i++) {
      const li = document.createElement('li')
      li.className = `indicator${i === 0 ? ' active' : ''}`
      li.dataset.slideTo = String(i)
      ol.appendChild(li)
      this.indicators.push(li)
    }
    this.container.appendChild(ol)
  }

  #bindControls() {
    const pauseBtn = this.container.querySelector('#pause-btn')
    const prevBtn = this.container.querySelector('#prev-btn')
    const nextBtn = this.container.querySelector('#next-btn')
    const indicatorsContainer = this.container.querySelector('#indicators-container')

    pauseBtn.addEventListener('click', () => this.pausePlay())
    prevBtn.addEventListener('click', () => {
      this.pause()
      this.prev()
    })
    nextBtn.addEventListener('click', () => {
      this.pause()
      this.next()
    })
    indicatorsContainer.addEventListener('click', (e) => this.#indicatorClick(e))
  }

  #bindKeyboard() {
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault()
        this.pausePlay()
      } else if (e.code === 'ArrowLeft') {
        this.pause()
        this.prev()
      } else if (e.code === 'ArrowRight') {
        this.pause()
        this.next()
      }
    })
  }

  #bindHoverPause() {
    if (!this.pauseOnHover) return
    this.container.addEventListener('mouseenter', () => this.pause())
    this.container.addEventListener('mouseleave', () => this.play())
  }

  #updateActive(newIndex) {
    if (this.slides[this.#currentSlide]) this.slides[this.#currentSlide].classList.remove('active')
    if (this.indicators[this.#currentSlide]) this.indicators[this.#currentSlide].classList.remove('active')

    this.slides[newIndex].classList.add('active')
    if (this.indicators[newIndex]) this.indicators[newIndex].classList.add('active')
  }

  #updatePauseIcons() {
    const pauseIcon = this.container.querySelector('#fa-pause-icon')
    const playIcon = this.container.querySelector('#fa-play-icon')
    if (!pauseIcon || !playIcon) return
    if (this.isPlaying) {
      pauseIcon.style.opacity = '1'
      playIcon.style.opacity = '0'
    } else {
      pauseIcon.style.opacity = '0'
      playIcon.style.opacity = '1'
    }
  }

  #indicatorClick(e) {
    const target = e.target
    if (!target || !target.classList.contains('indicator')) return
    this.pause()
    this.#gotoNth(+target.dataset.slideTo)
  }

  #gotoNth(n) {
    if (this.slides[this.#currentSlide]) this.slides[this.#currentSlide].classList.remove('active')
    if (this.indicators[this.#currentSlide]) this.indicators[this.#currentSlide].classList.remove('active')

    if (typeof n !== 'number' || !Number.isFinite(n) || Number.isNaN(n)) {
      throw new TypeError('Argument to _gotoNth must be a number')
    }

    this.#currentSlide = (n + this.#SLIDES_COUNT) % this.#SLIDES_COUNT

    this.slides[this.#currentSlide].classList.add('active')
    if (this.indicators[this.#currentSlide]) this.indicators[this.#currentSlide].classList.add('active')
  }
}

class SwipeCarousel extends Carousel {
  #startX = null
  #mouseDown = false

  constructor(options = {}) {
    super(options)
    this.#bindSwipe()
  }

  #bindSwipe() {
    const threshold = this.#getThreshold()

    this.container.addEventListener('touchstart', (e) => {
      if (!e.changedTouches || !e.changedTouches.length) return
      this.#startX = e.changedTouches[0].pageX
    }, { passive: true })

    this.container.addEventListener('touchend', (e) => {
      if (this.#startX == null || !e.changedTouches || !e.changedTouches.length) return
      const dx = e.changedTouches[0].pageX - this.#startX
      this.#handleDelta(dx, threshold)
      this.#startX = null
    })

    this.container.addEventListener('mousedown', (e) => {
      this.#mouseDown = true
      this.#startX = e.pageX
    })

    this.container.addEventListener('mouseup', (e) => {
      if (!this.#mouseDown) return
      const dx = e.pageX - this.#startX
      this.#handleDelta(dx, threshold)
      this.#mouseDown = false
      this.#startX = null
    })
  }

  #getThreshold() {
    const attr = this.container.getAttribute('data-swipe-threshold')
    const n = attr ? Number(attr) : NaN
    if (Number.isFinite(n) && n > 0) return n
    return 100
  }

  #handleDelta(dx, threshold) {
    if (Math.abs(dx) < threshold) return
    this.pause()
    if (dx < 0) this.next()
    else this.prev()
  }
}

export { Carousel, SwipeCarousel }
export default SwipeCarousel
